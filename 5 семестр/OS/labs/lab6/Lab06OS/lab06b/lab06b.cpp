#define _CRT_SECURE_NO_WARNINGS
#include <windows.h>
#include <iostream>
#include <cstdio>
#include <string>

using namespace std;

// Функция выполнения цикла для всех процессов
void run_loop(const char* label, HANDLE hMutex) {
    const char* userName = "User-cda69a5b";
    int nameLen = (int)strlen(userName);
    int nameIter = 0;

    for (int i = 1; i <= 90; i++) {
        // Захват мьютекса на 30-й итерации (вход в критическую зону)
        if (i == 30) WaitForSingleObject(hMutex, INFINITE);

        if (i >= 30 && i <= 60)
            printf("[%s - CRITICAL] PID: %lu, Iter: %d, Char: %c\n", label, GetCurrentProcessId(), i, userName[nameIter]);
        else
            printf("[%s] PID: %lu, Iter: %d, Char: %c\n", label, GetCurrentProcessId(), i, userName[nameIter]);

        nameIter = (nameIter + 1) % nameLen;

        // Освобождение мьютекса на 60-й итерации (выход из зоны)
        if (i == 60) ReleaseMutex(hMutex);

        Sleep(100);
    }
}

int main(int argc, char** argv) {
    const char* mutexName = "Global\\MyLab06Mutex"; // Имя мьютекса для межпроцессного доступа

    if (argc < 2) {
        // --- РОДИТЕЛЬСКИЙ ПРОЦЕСС ---

        // Создание именованного мьютекса
        HANDLE hMutex = CreateMutexA(NULL, FALSE, mutexName);
        if (hMutex == NULL) return 1;

        STARTUPINFOA si[2];
        PROCESS_INFORMATION pi[2];
        char cmd[MAX_PATH];
        sprintf(cmd, "%s child", argv[0]); // Аргумент для идентификации дочернего процесса

        for (int i = 0; i < 2; i++) {
            ZeroMemory(&si[i], sizeof(si[i]));
            si[i].cb = sizeof(si[i]);
            // Запуск дочерних процессов в новых консолях
            CreateProcessA(NULL, cmd, NULL, NULL, FALSE, CREATE_NEW_CONSOLE, NULL, NULL, &si[i], &pi[i]);
        }

        run_loop("Parent", hMutex); // Запуск цикла родителя

        // Ожидание завершения дочерних процессов и очистка
        WaitForSingleObject(pi[0].hProcess, INFINITE);
        WaitForSingleObject(pi[1].hProcess, INFINITE);
        CloseHandle(hMutex);

    }
    else {
        // --- ДОЧЕРНИЙ ПРОЦЕСС ---

        // Открытие уже созданного мьютекса по имени
        HANDLE hMutex = OpenMutexA(MUTEX_ALL_ACCESS, FALSE, mutexName);
        if (hMutex != NULL) {
            run_loop("Child", hMutex);
            CloseHandle(hMutex);
        }
    }

    return 0;
}