#include "lab07.h"
void GetCodeOfRusLetters() {
    for (int i = 1; i < 6;i++) {
        char code;
        cout << "Введите символ ";
        cin >> code;
        if (code >= 'а' && code <='я') {
            printf("Это русская буква %c, код Windows-1251 = %X\n", code, code);
            code = code - 0x20;
            printf("Прописная буква %c, ", code);
            cout << endl;
        }
        else if (code >= 'А' && code <= 'Я') {
            printf("Это русская буква %c, код Windows-1251 = %X\n", code, code);
            code = code + 0x20;
            printf("Строчная буква %c, ", code);
            cout << endl;
        }
        else {
            cout << "Ошибка" << endl;
        }

    }
}