#include <windows.h>
#include <iostream>
#include <vector>
#include <chrono>
#include <algorithm>

#define MAX_PRIMES 10000000
#define MAX_PRIMES_PER_THREAD 5000000

using namespace std;

// Глобальные переменные
int primes[MAX_PRIMES];
int primesCount = 0;
CRITICAL_SECTION cs;
DWORD tlsIndex = TLS_OUT_OF_INDEXES;

// Проверка числа на простоту
bool IsPrime(int n) {
    if (n < 2) return false;
    if (n == 2) return true;
    if (n % 2 == 0) return false;
    for (int i = 3; i * i <= n; i += 2) {
        if (n % i == 0) return false;
    }
    return true;
}

// Функция потока
DWORD WINAPI Func(LPVOID lpParam) {
    int* range = (int*)lpParam;
    int start = range[0];
    int end = range[1];
    delete[] range; // Удаляем массив, выделенный в main

    // Выделяем локальный буфер для этого потока
    int* tlsBuff = new int[MAX_PRIMES_PER_THREAD];
    int lCount = 0;

    // Сохраняем указатель на буфер в TLS (Thread Local Storage)
    if (!TlsSetValue(tlsIndex, tlsBuff)) {
        cerr << "TlsSetValue failed" << endl;
        delete[] tlsBuff;
        return 1;
    }

    for (int i = start; i <= end; i++) {
        if (IsPrime(i)) {
            if (lCount < MAX_PRIMES_PER_THREAD) {
                tlsBuff[lCount++] = i;
            }
            else break;
        }
    }

    // Копируем найденные простые числа в общий массив под защитой критической секции
    EnterCriticalSection(&cs);
    for (int i = 0; i < lCount; i++) {
        if (primesCount < MAX_PRIMES) {
            primes[primesCount++] = tlsBuff[i];
        }
    }
    LeaveCriticalSection(&cs);

    // Очистка ресурсов потока
    delete[] tlsBuff;
    TlsSetValue(tlsIndex, nullptr);
    return 0;
}

int main(int argc, char** argv) {
    if (argc < 4) {
        cerr << "Usage: lab4p1.exe {threadCount} {start} {end}" << endl;
        return 1;
    }

    int threadCount = atoi(argv[1]);
    int start = atoi(argv[2]);
    int end = atoi(argv[3]);

    if (threadCount <= 0 || start <= 0 || end <= 0 || start >= end) {
        cerr << "Invalid input values." << endl;
        return 1;
    }

    int totalNums = end - start + 1;
    int numsForOneThread = totalNums / threadCount;
    int numsRemained = totalNums % threadCount;

    InitializeCriticalSection(&cs);

    tlsIndex = TlsAlloc();
    if (tlsIndex == TLS_OUT_OF_INDEXES) {
        cerr << "TlsAlloc failed" << endl;
        DeleteCriticalSection(&cs);
        return 1;
    }

  
    vector<HANDLE> threads(threadCount);

    auto startTime = std::chrono::high_resolution_clock::now();

    int currentStart = start;
    for (int i = 0; i < threadCount; i++) {
        int currentCount = numsForOneThread;
        if (i == threadCount - 1) {
            currentCount += numsRemained;
        }
        int currentEnd = currentStart + currentCount - 1;

        int* range = new int[2];
        range[0] = currentStart;
        range[1] = currentEnd;

        threads[i] = CreateThread(NULL, 0, Func, range, 0, NULL);
        if (threads[i] == NULL) {
            cerr << "CreateThread failed for thread " << i << endl;
            delete[] range;
        }
        currentStart = currentEnd + 1;
    }

    // Ожидание завершения всех потоков
    WaitForMultipleObjects(threadCount, threads.data(), TRUE, INFINITE);

    auto endTime = std::chrono::high_resolution_clock::now();

    // Закрытие дескрипторов
    for (int i = 0; i < threadCount; i++) {
        if (threads[i]) CloseHandle(threads[i]);
    }

    auto duration = std::chrono::duration_cast<std::chrono::milliseconds>(endTime - startTime);
    cout << "Calculation time: " << duration.count() << " ms" << endl;
    cout << "Primes found: " << primesCount << endl;

    // Сортировка, так как потоки могли записывать данные в разном порядке
    std::sort(primes, primes + primesCount);

  
    
    for (int i = 0; i < primesCount; i++) {
        cout << primes[i] << " ";
    }
    cout << endl;
    

    // Очистка глобальных ресурсов
    TlsFree(tlsIndex);
    DeleteCriticalSection(&cs);

    system("pause");
    return 0;
}