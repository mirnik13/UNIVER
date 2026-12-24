#include <iostream>
#include <Windows.h>
#include "modul1.h"
#include "modul2.h"
#include "modul3.h"
using namespace std;
int main()
{
    SetConsoleOutputCP(1251);
    SetConsoleCP(1251);
    char code;
    int m = 0;
    setlocale(LC_CTYPE, "Russian");
    while (m != 4) {
        cout << "¬ыберите вариант использовани€ программы" << endl;
        cout << "1 Ц определение разницы значений кодов в ASCII буквы в прописном и строчном написании, если введен символ латинского алфавита, иначе вывод сообщени€ об ошибке; " << endl;
        cout << "2 Ц определение разницы значений кодов в Windows-1251 буквы в прописном и строчном написании, если введен символ русского алфавита, иначе вывод сообщени€ об ошибке;" << endl;
        cout << "3 Ц вывод в консоль кода символа, соответствующего введенной цифре, иначе вывод сообщени€ об ошибке" << endl;
        cout << "4 Ц выход из программы." << endl;
        cin >> m;
        switch (m)
        {
        case 1:
        {
            case1();
        }break;
        case 2:
        {
            case2();
        }break;
        case 3:
        {
            case3();
        }
        break;
        }
    }
}


