#include "lab07.h"
void GetCodeOfNumbers() {
    for (int a = 0; a < 6; a++)
    {
        char code;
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