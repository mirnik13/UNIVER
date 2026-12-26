#include <windows.h>
#include <stdio.h>

int main() {
    // Структуры для настройки запуска и получения информации о новых процессах
    STARTUPINFOA si1, si2;
    PROCESS_INFORMATION pi1, pi2;

    // Инициализация структур (cb должен содержать размер структуры)
    ZeroMemory(&si1, sizeof(si1));
    si1.cb = sizeof(si1);
    ZeroMemory(&pi1, sizeof(pi1));

    ZeroMemory(&si2, sizeof(si2));
    si2.cb = sizeof(si2);
    ZeroMemory(&pi2, sizeof(pi2));

    // Командные строки (должны быть в редактируемом буфере char[])
    char cmd1[] = "lab07x.exe 60";
    char cmd2[] = "lab07x.exe 120";

    // Создание первого дочернего процесса
    if (!CreateProcessA(NULL, cmd1, NULL, NULL, FALSE, 0, NULL, NULL, &si1, &pi1)) {
        printf("Failed to create first process. Error: %lu\n", GetLastError());
        return 1;
    }

    // Создание второго дочернего процесса
    if (!CreateProcessA(NULL, cmd2, NULL, NULL, FALSE, 0, NULL, NULL, &si2, &pi2)) {
        printf("Failed to create second process. Error: %lu\n", GetLastError());
        CloseHandle(pi1.hProcess);
        CloseHandle(pi1.hThread);
        return 1;
    }

    // Закрываем дескрипторы основных потоков дочерних процессов, так как они нам не нужны
    CloseHandle(pi1.hThread);
    CloseHandle(pi2.hThread);

    printf("Parent process is waiting for child processes to finish...\n");

    // Помещение дескрипторов процессов в массив для функции ожидания
    HANDLE procs[2] = { pi1.hProcess, pi2.hProcess };

    // Синхронизация: TRUE означает ожидание завершения ВСЕХ процессов в массиве
    WaitForMultipleObjects(2, procs, TRUE, INFINITE);

    // Очистка ресурсов: закрытие дескрипторов процессов после их завершения
    CloseHandle(pi1.hProcess);
    CloseHandle(pi2.hProcess);

    printf("Parent process finished.\n");
    return 0;
}