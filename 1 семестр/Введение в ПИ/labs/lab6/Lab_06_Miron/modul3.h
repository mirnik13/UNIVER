#pragma once
#include <iostream>
#include <Windows.h>
using namespace std;
void case3() {
    SetConsoleOutputCP(1251);
    SetConsoleCP(1251);
    char code;
    setlocale(LC_CTYPE, "Russian");
    for (int a = 0; a < 6; a++)
    {
        cout << "Введите символ:" << endl;
        cin >> code;
        if (code >= 0x30 && code <= 0x39)
        {
            printf("код Windows-1251 = %X\n", code);

        }
        else {
            cout << "Error!" << endl;
        }

    }
}