#define _CRT_SECURE_NO_WARNINGS
#include <windows.h>
#include <iostream>
#include <cstdio>
#include <string>

using namespace std;

CRITICAL_SECTION cs; // Объект критической секции
const char* USER_NAME = "User-cda69a5b";

void run_loop(const char* threadLabel) {
    int nameLen = strlen(USER_NAME);
    int nameIter = 0;

    for (int i = 1; i <= 90; i++) {
        // Захват критической секции на 30-й итерации
        if (i == 30) EnterCriticalSection(&cs);

        if (i >= 30 && i <= 60) printf("[CRITICAL] ");

        printf("Thread %s: PID %lu, TID %lu, Iter %d, Char: %c\n",
            threadLabel, GetCurrentProcessId(), GetCurrentThreadId(), i, USER_NAME[nameIter]);

        nameIter = (nameIter + 1) % nameLen; // Циклический перебор букв

        // Освобождение критической секции на 60-й итерации
        if (i == 60) LeaveCriticalSection(&cs);

        Sleep(100); // Задержка 100 мс
    }
}

// Функция потока
DWORD WINAPI threadFunc(LPVOID lpParam) {
    run_loop((const char*)lpParam);
    return 0;
}

int main() {
    InitializeCriticalSection(&cs); // Инициализация секции

    HANDLE handles[2];
    // Создание двух дочерних потоков
    handles[0] = CreateThread(NULL, 0, threadFunc, (LPVOID)"A", 0, NULL);
    handles[1] = CreateThread(NULL, 0, threadFunc, (LPVOID)"B", 0, NULL);

    run_loop("Main"); // Работа главного потока

    WaitForMultipleObjects(2, handles, TRUE, INFINITE); // Ожидание завершения А и В

    // Очистка ресурсов
    CloseHandle(handles[0]);
    CloseHandle(handles[1]);
    DeleteCriticalSection(&cs); // Удаление секции

    return 0;
}