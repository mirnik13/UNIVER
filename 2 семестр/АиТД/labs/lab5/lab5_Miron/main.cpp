
#include <iostream>
#include <stack>
#include <string>
#include <Windows.h>

using namespace std;

// Функция для проверки корректности скобочной последовательности
bool checkBrackets(string str) {
    stack<char> s; // Создаем стек для хранения открывающих скобок
    for (char c : str) {
        if (c == '(' || c == '[' || c == '{') { // Если символ - открывающая скобка, помещаем её в стек
            s.push(c);
        }
        else if (c == ')' || c == ']' || c == '}') { // Если символ - закрывающая скобка
            if (s.empty()) { // Если стек пуст, значит нет соответствующей открывающей скобки
                return false;
            }
            char last = s.top(); // Получаем верхний элемент из стека
            s.pop(); // Удаляем верхний элемент из стека
            // Проверяем соответствие открывающей и закрывающей скобок
            if ((c == ')' && last != '(') || (c == ']' && last != '[') || (c == '}' && last != '{')) {
                return false;
            }
        }
    }
    return s.empty(); // Если после обработки строки стек пуст, то скобочная последовательность корректна
}

int main() {
    SetConsoleCP(1251);
    SetConsoleOutputCP(1251);
    string str;
    cout << "Введите строку: ";
    getline(cin, str);
    // Проверяем скобочную последовательность и выводим результат
    if (checkBrackets(str)) {
        cout << "верно\n";
    }
    else {
        cout << "неверно\n";
    }
    return 0;
}
