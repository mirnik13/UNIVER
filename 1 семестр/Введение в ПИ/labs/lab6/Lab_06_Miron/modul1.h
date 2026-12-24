#pragma once
#include <iostream>
#include <Windows.h>
using namespace std;
char code;
void case1() {
    SetConsoleOutputCP(1251);
    SetConsoleCP(1251);
    setlocale(LC_CTYPE, "Russian");
    for (int a = 0; a < 6; a++)
    {
        cout << "Введите символ:" << endl;
        cin >> code;
        if (code >= 0x61 && code <= 0x7A)
        {
            printf("Это латинская буква %c, код Windows-1251 = %X\n", code, code);
            code = code - 0x20;
            printf("Прописная буква %c, ", code);
            cout << endl;
        }
        else if (code >= 0x41 && code <= 0x5A)
        {
            printf("Это латинская буква %c, код Windows-1251 = %X\n", code, code);
            code = code + 0x20;
            printf("Строчная буква %c, ", code);
            cout << endl;
        }
        else { cout << "Error!"; }
    }


}

