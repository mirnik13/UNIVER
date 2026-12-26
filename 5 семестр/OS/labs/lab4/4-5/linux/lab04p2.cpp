#include <unistd.h>
#include <iostream>
#include <stdio.h>
#include <string>
#include <algorithm>
#include <pthread.h>
#include <cstdlib>
#include <chrono>

#define MAX_PRIMES 10000000
#define MAX_PRIMES_PER_THREAD 5000000

using namespace std;

int primes[MAX_PRIMES];
int primesCount = 0;

pthread_mutex_t cs;

__thread int* tlsBuff = nullptr;
__thread int lCount = 0;

bool IsPrime(int n)
{
    if (n < 2) return false;
    if (n == 2) return true;
    if (n % 2 == 0) return false;
    for (int i = 3; i * i <= n; i += 2)
    {
        if (n % i == 0) return false;
    }
    return true;
}

void* Func(void* lpParam)
{
    int* range = (int*)lpParam;
    int start = range[0];
    int end = range[1];
    delete[] range;

    tlsBuff = new int[MAX_PRIMES_PER_THREAD];
    lCount = 0;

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
    tlsBuff = nullptr;
    lCount = 0;

    return nullptr;
}

int main(int argc, char** argv)
{
    if (argc < 4)
    {
        cerr << "usage: ./l4primes {threadCount} {start} {end}" << endl;
        return 1;
    }
    int threadCount = atoi(argv[1]);
    int start = atoi(argv[2]);
    int end = atoi(argv[3]);
    if (threadCount <= 0 || start <= 0 || end <= 0 || start >= end)
    {
        cerr << "threadCount: " << threadCount << " start: " << start <<
            " end: " << end << endl;
        cerr << "values should be > than 0\nstart should be less than end" << endl;
        return 1;
    }

    int totalNums = end - start + 1;
    int numsForOneProcess = totalNums / threadCount;
    int numsRemained = totalNums - (numsForOneProcess * threadCount);

    auto startTime = chrono::high_resolution_clock::now();

    pthread_mutex_init(&cs, nullptr);

    pthread_t threads[threadCount];
    int currentStart = start;
    for (int i = 0; i < threadCount; i++)
    {
        int currentCount = numsForOneProcess;
        if (i == threadCount - 1)
        {
            currentCount += numsRemained;
        }
        int currentEnd = currentStart + currentCount - 1;

        int* range = new int[2];
        range[0] = currentStart;
        range[1] = currentEnd;

        if (pthread_create(&threads[i], nullptr, Func, range) != 0)
        {
            cerr << "create thread fail" << endl;
            delete[] range;
            return 1;
        }
        currentStart = currentEnd + 1;
    }

    for (int i = 0; i < threadCount; i++)
    {
        pthread_join(threads[i], nullptr);
    }

    auto endTime = chrono::high_resolution_clock::now();
    auto duration = chrono::duration_cast<chrono::milliseconds>(endTime - startTime);

    pthread_mutex_destroy(&cs);

    cout << "calculation time: " << duration.count() << " ms" << endl;
    cout << "continue?..." << endl;
    cin.get();

    std::sort(primes, primes + primesCount);
    for (int i = 0; i < primesCount; i++)
    {
        cout << primes[i] << " ";
    }
    cout << endl;

    return 0;
}
