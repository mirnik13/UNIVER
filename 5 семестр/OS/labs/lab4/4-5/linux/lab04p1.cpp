#include <unistd.h>
#include <stdio.h>
#include <iostream>
#include <pthread.h>
#include <sys/syscall.h>
#include <chrono>
#include <algorithm>

#define MAX_PRIMES 100000000
#define MAX_PRIMES_PER_THREAD 10000000

using namespace std;

pthread_key_t tls_key;
pthread_once_t once_control = PTHREAD_ONCE_INIT;
pthread_mutex_t cs;

bool IsPrime(int n)
{
    if (n < 2) return false;
    if (n == 2) return true;
    if (n % 2 == 0) return false;
    for (int i = 3; i * i < n; i += 2)
    {
        if (n % i == 0) return false;
    }
    return true;
}

void tls_destructor(void* ptr)
{
    delete[] static_cast<int*>(ptr);
}
void InitTLS()
{
    pthread_key_create(&tls_key, tls_destructor);
}



int primes[MAX_PRIMES];
int primesCount = 0;

void* ThreadFunc(void* parm)
{
    int* range = (int*)parm;
    int start = range[0];
    int end = range[1];
    delete[] range;

    pthread_once(&once_control, InitTLS);

    int* tlsBuff = new int[MAX_PRIMES_PER_THREAD];
    int lCount = 0;
    pthread_setspecific(tls_key, tlsBuff);
    for (int i = start; i <= end; i++)
    {
        if (IsPrime(i))
        {
            if (lCount < MAX_PRIMES_PER_THREAD)
            {
                tlsBuff[lCount++] = i;
            }
            else break;

        }
    }
    pthread_mutex_lock(&cs);
    for (int i = 0; i < lCount; i++)
    {
        primes[primesCount++] = tlsBuff[i];
    }
    pthread_mutex_unlock(&cs);
    delete[] tlsBuff;
    pthread_setspecific(tls_key, nullptr);

    return nullptr;
}

int main(int argc, char** argv)
{
    if (argc < 4)
    {
        cerr << "usage: l4primes.exe {threadCount} {start} {end}" << endl;
        return 1;
    }
    int threadCount = atoi(argv[1]);
    int start = atoi(argv[2]);
    int end = atoi(argv[3]);

    if (threadCount <= 0 || start <= 0 || end <= 0 || start >= end)
    {
        cerr << "values should be more than 0 and start < end" << endl;
        return 1;
    }
    int totalNums = end - start + 1;
    int numsForOneThread = totalNums / threadCount;
    int numsRemained = totalNums - (numsForOneThread * threadCount);

    auto startTime = std::chrono::high_resolution_clock::now();

    pthread_mutex_init(&cs, nullptr);

    pthread_once(&once_control, InitTLS);

    pthread_t handles[threadCount];

    int currentStart = start;
    for (int i = 0; i < threadCount; i++)
    {
        int currentCount = numsForOneThread;
        if (i == threadCount - 1)
        {
            currentCount += numsRemained;
        }
        int currentEnd = currentStart + currentCount - 1;

        int* range = new int[2];
        range[0] = currentStart;
        range[1] = currentEnd;

        if (pthread_create(&handles[i], nullptr, ThreadFunc, range) != 0)
        {
            cerr << "pthread_create fail" << endl;
            delete[]range;
            return 1;
        }
        currentStart = currentEnd + 1;
    }

    for (int i = 0; i < threadCount; i++)
    {
        pthread_join(handles[i], nullptr);
    }

    auto endTime = chrono::high_resolution_clock::now();

    auto duration = chrono::duration_cast<chrono::milliseconds>(endTime - startTime);
    cout << "time calculating: " << duration.count() << " ms" << endl;

    std::sort(primes, primes + primesCount);

    cout << "continue?...";
    cin.get();

    for (int i = 0; i < primesCount; i++)
    {
        cout << primes[i] << " ";
    }
    cout << endl;

    pthread_mutex_destroy(&cs);
    pthread_key_delete(tls_key);

    return 0;

}
