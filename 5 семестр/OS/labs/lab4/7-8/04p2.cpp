#include <windows.h>
#include <iostream>
#include <vector> 
#include <stdio.h>
#include <string>
#include <algorithm>
#include <chrono>

#define MAX_PRIMES 10000000
#define MAX_PRIMES_PER_THREAD 5000000
using namespace std;

int primes[MAX_PRIMES];
int primesCount = 0;
CRITICAL_SECTION cs;

thread_local int* tlsBuff = nullptr;
thread_local int lCount = 0;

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

DWORD WINAPI Func(LPVOID lpParam)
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

    EnterCriticalSection(&cs);
    for (int i = 0; i < lCount; i++)
    {
        
        if (primesCount < MAX_PRIMES)
        {
            primes[primesCount++] = tlsBuff[i];
        }
    }
    LeaveCriticalSection(&cs);

    delete[] tlsBuff;
    tlsBuff = nullptr;
    return 0;
}

int main(int argc, char** argv)
{
    if (argc < 4)
    {
        cerr << "Usage: l4primes.exe {threadCount} {start} {end}" << endl;
        return 1;
    }

    int threadCount = atoi(argv[1]);
    int start = atoi(argv[2]);
    int end = atoi(argv[3]);


    if (threadCount > MAXIMUM_WAIT_OBJECTS) {
        cerr << "Error: threadCount cannot exceed " << MAXIMUM_WAIT_OBJECTS << endl;
        return 1;
    }

    if (threadCount <= 0 || start <= 0 || end <= 0 || start >= end)
    {
        cerr << "Invalid parameters." << endl;
        return 1;
    }

    int totalNums = end - start + 1;
    int numsPerThread = totalNums / threadCount;
    int numsRemained = totalNums % threadCount;

    InitializeCriticalSection(&cs);

    auto startTime = chrono::high_resolution_clock::now();


    vector<HANDLE> threads(threadCount);

    int currentStart = start;
    for (int i = 0; i < threadCount; i++)
    {
        int currentCount = numsPerThread;
        if (i == threadCount - 1) currentCount += numsRemained;

        int currentEnd = currentStart + currentCount - 1;

        int* range = new int[2];
        range[0] = currentStart;
        range[1] = currentEnd;

        threads[i] = CreateThread(NULL, 0, Func, range, 0, NULL);
        if (threads[i] == NULL)
        {
            cerr << "CreateThread failed" << endl;
            delete[] range;
        }
        currentStart = currentEnd + 1;
    }


    WaitForMultipleObjects((DWORD)threads.size(), threads.data(), TRUE, INFINITE);

    auto endTime = chrono::high_resolution_clock::now();

    for (HANDLE h : threads)
    {
        if (h) CloseHandle(h);
    }

    auto duration = chrono::duration_cast<chrono::milliseconds>(endTime - startTime);
    cout << "Calculation time: " << duration.count() << " ms" << endl;
    cout << "Primes found: " << primesCount << endl;

    std::sort(primes, primes + primesCount);

    system("pause");

    // ¬ывод ограничен, чтобы консоль не тормозила
    for (int i = 0; i < min(primesCount, 1000); i++)
    {
        cout << primes[i] << " ";
    }
    if (primesCount > 1000) cout << "... (and more)";
    cout << endl;

    DeleteCriticalSection(&cs);
    return 0;
}