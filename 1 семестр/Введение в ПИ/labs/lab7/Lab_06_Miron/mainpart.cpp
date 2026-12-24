#include "lab07.h"

void main()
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
        cin.ignore(cin.rdbuf()->in_avail());
        switch (m)
        {
            case 1: getCodeOfLatinLetters(); 
                  break;
        case 2: GetCodeOfRusLetters(); 
            break;
        
            case 3: GetCodeOfNumbers(); 
                break;
            case 4: exit(0); 
                break;
        }
    }
    return;
}


