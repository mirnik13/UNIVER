#define _CRT_SECURE_NO_WARNINGS
#include <windows.h>
#include <cstdlib>
#include <iostream>
#include <cstdio>

using namespace std;

int main(int argc, char** argv)
{
    const char* eventName = "Global\\lab06d_event"; // Имя события для межпроцессного доступа
    const char* userName = "User-cda69a5b";
    int nameLength = (int)strlen(userName);
    int nameIter = 0;

    if (argc < 2)
    {
        // --- РОДИТЕЛЬСКИЙ ПРОЦЕСС ---

        // Создание события: ManualReset=TRUE (не сбрасывается само), InitialState=FALSE (выключено)
        HANDLE hEvent = CreateEventA(NULL, TRUE, FALSE, eventName);
        if (hEvent == NULL) return 1;

        STARTUPINFOA si[2];
        PROCESS_INFORMATION pi[2];
        const char* labels[] = { "Child_A", "Child_B" };

        for (int i = 0; i < 2; i++)
        {
            ZeroMemory(&si[i], sizeof(si[i]));
            si[i].cb = sizeof(si[i]);
            char cmd[MAX_PATH];
            sprintf(cmd, "%s %s", argv[0], labels[i]); // Подготовка команды запуска

            // Запуск дочерних процессов в новых консолях
            CreateProcessA(NULL, cmd, NULL, NULL, FALSE, CREATE_NEW_CONSOLE, NULL, NULL, &si[i], &pi[i]);
        }

        // 1-й этап: выполнение итераций 1-15 (дочерние процессы в это время спят)
        for (int i = 1; i <= 15; i++)
        {
            printf("Parent: PID %lu, Iter %d, Char: %c\n", GetCurrentProcessId(), i, userName[nameIter]);
            nameIter = (nameIter + 1) % nameLength;
            Sleep(100);
        }

        // 2-й этап: установка события в сигнальное состояние (пробуждение всех дочерних процессов)
        cout << "--- PARENT SIGNALS EVENT (Iteration 16) ---" << endl;
        SetEvent(hEvent);

        // Продолжение работы вместе с дочерними процессами (16-90)
        for (int i = 16; i <= 90; i++)
        {
            printf("Parent: PID %lu, Iter %d, Char: %c\n", GetCurrentProcessId(), i, userName[nameIter]);
            nameIter = (nameIter + 1) % nameLength;
            Sleep(100);
        }

        // Ожидание завершения дочерних процессов и очистка
        for (int i = 0; i < 2; i++) {
            WaitForSingleObject(pi[i].hProcess, INFINITE);
            CloseHandle(pi[i].hProcess);
            CloseHandle(pi[i].hThread);
        }
        CloseHandle(hEvent);
    }
    else
    {
        // --- ДОЧЕРНИЙ ПРОЦЕСС ---
        const char* myLabel = argv[1];

        // Открытие доступа к событию, созданному родителем
        HANDLE hEvent = OpenEventA(EVENT_ALL_ACCESS, FALSE, eventName);
        if (hEvent == NULL) return 1;

        // Ожидание сигнала (поток заблокирован здесь, пока родитель не вызовет SetEvent)
        WaitForSingleObject(hEvent, INFINITE);

        for (int i = 1; i <= 90; i++)
        {
            printf("%s: PID %lu, Iter %d, Char: %c\n", myLabel, GetCurrentProcessId(), i, userName[nameIter]);
            nameIter = (nameIter + 1) % nameLength;
            Sleep(100);
        }

        CloseHandle(hEvent);
    }
    return 0;
}