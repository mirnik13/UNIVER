#include <windows.h>
#include <iostream>
#include <tlhelp32.h> 
#include <stdio.h>

using namespace std;

int main()
{
    // Получаем ID текущего процесса
    DWORD current_pid = GetCurrentProcessId();
    cout << "Current Process ID: " << current_pid << endl;
    cout << "Listing threads..." << endl;
    cout << "---------------------------" << endl;

    // Создаем "снимок" (snapshot) всех потоков в системе на данный момент
    HANDLE threadsnap = CreateToolhelp32Snapshot(TH32CS_SNAPTHREAD, 0);

    if (threadsnap == INVALID_HANDLE_VALUE)
    {
        cerr << "Error: CreateToolhelp32Snapshot failed" << endl;
        return 1;
    }

    THREADENTRY32 thread;
    thread.dwSize = sizeof(THREADENTRY32);

    // Берем первый поток из снимка
    if (!Thread32First(threadsnap, &thread))
    {
        cerr << "Error: Thread32First failed" << endl;
        CloseHandle(threadsnap);
        return 1;
    }

    // Используем цикл do-while, чтобы обработать первый поток, 
    // полученный в Thread32First, а затем переходить к следующим.
    do
    {
        // Проверяем, принадлежит ли поток нашему процессу
        if (thread.th32OwnerProcessID == current_pid)
        {
            cout << "Thread ID: " << thread.th32ThreadID << endl;
        }
    } while (Thread32Next(threadsnap, &thread));

    
    CloseHandle(threadsnap);

    cout << "---------------------------" << endl;
    system("pause");

    return 0;
}