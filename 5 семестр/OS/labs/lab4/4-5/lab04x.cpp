#include <windows.h>
#include <iostream>
#include <stdio.h>
#include <string>

using namespace std;

int main(int argc, char** argv)
{
    int N;
    char name[] = "User-cda69a5b";

    // Вычитаем 1, чтобы не печатать невидимый символ '\0' в конце строки
    int nameLength = sizeof(name) / sizeof(name[0]) - 1;
    int nameIter = 0;

    // Проверка аргументов командной строки
    if (argc <= 1)
    {
        cerr << "usage: lab04x {N}" << endl;
        return 1;
    }

    N = atoi(argv[1]);
    if (N <= 0)
    {
        cerr << "N should be more than 0" << endl;
        return 1;
    }

    for (int i = 0; i <= N; i++)
    {
       
        printf("%lu - %lu - %d - %c\n",
            GetCurrentProcessId(),
            GetCurrentThreadId(),
            i,
            name[nameIter++]);

        if (nameIter >= nameLength)
        {
            nameIter = 0;
        }

        Sleep(300);
    }

    return 0; 
}