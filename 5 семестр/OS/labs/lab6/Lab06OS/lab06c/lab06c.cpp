#define _CRT_SECURE_NO_WARNINGS
#include <windows.h>
#include <cstdlib>
#include <iostream>
#include <cstdio>

using namespace std;

// Функция выполнения цикла (общая для всех процессов)
void run_loop(const char* label, HANDLE hSemaphore) {
    const char* name = "User-cda69a5b";
    int nameLength = strlen(name);
    int nameIter = 0;

    for (int i = 1; i <= 90; i++) {
        // P-операция: уменьшение счетчика семафора (захват ресурса)
        if (i == 30) WaitForSingleObject(hSemaphore, INFINITE);

        if (i >= 30 && i <= 60)
            printf("[%s - CRIT] PID: %lu, Iter: %d, Char: %c\n", label, GetCurrentProcessId(), i, name[nameIter]);
        else
            printf("[%s] PID: %lu, Iter: %d, Char: %c\n", label, GetCurrentProcessId(), i, name[nameIter]);

        // V-операция: увеличение счетчика семафора на 1 (освобождение ресурса)
        if (i == 60) ReleaseSemaphore(hSemaphore, 1, NULL);

        nameIter = (nameIter + 1) % nameLength; // Циклический перебор букв
        Sleep(100);
    }
}

int main(int argc, char** argv) {
    const char* semName = "Global\\Lab06cSemaphore"; // Имя семафора для межпроцессного доступа

    if (argc < 2) {
        // --- РОДИТЕЛЬСКИЙ ПРОЦЕСС ---

        // Создание бинарного семафора (начальное значение 1, максимум 1)
        HANDLE hSem = CreateSemaphoreA(NULL, 1, 1, semName);
        if (hSem == NULL) return 1;

        STARTUPINFOA si[2];
        PROCESS_INFORMATION pi[2];
        char cmd[MAX_PATH];
        sprintf(cmd, "%s child", argv[0]);

        for (int i = 0; i < 2; i++) {
            ZeroMemory(&si[i], sizeof(si[i]));
            si[i].cb = sizeof(si[i]);
            // Запуск дочерних процессов в отдельных консолях
            CreateProcessA(NULL, cmd, NULL, NULL, FALSE, CREATE_NEW_CONSOLE, NULL, NULL, &si[i], &pi[i]);
        }

        run_loop("Parent", hSem); // Цикл родителя

        // Ожидание завершения детей и очистка
        for (int i = 0; i < 2; i++) {
            WaitForSingleObject(pi[i].hProcess, INFINITE);
            CloseHandle(pi[i].hProcess);
            CloseHandle(pi[i].hThread);
        }
        CloseHandle(hSem);

    }
    else {
        // --- ДОЧЕРНИЙ ПРОЦЕСС ---

        // Открытие доступа к существующему семафору по имени
        HANDLE hSem = OpenSemaphoreA(SEMAPHORE_ALL_ACCESS, FALSE, semName);
        if (hSem != NULL) {
            run_loop("Child", hSem);
            CloseHandle(hSem);
        }
    }
    return 0;
}