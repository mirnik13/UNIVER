#include <iostream> 
#include <fstream> // Подключаем заголовочный файл fstream для работы с файлами
#include <string> // Подключаем заголовочный файл string для работы со строками
#include <stdio.h> // Подключаем заголовочный файл stdio.h для использования стандартных функций ввода/вывода
using namespace std; 

void getform(string* s) {
    ifstream ifile("FILE1.txt"); // Создаем объект ifstream для чтения из файла "FILE1.txt"
    if (!ifile.is_open()) { // Проверяем, удалось ли открыть файл
        cout << "Ошибка открытия файла FILE1.txt\n"; 
    }
    getline(ifile, *s); // Считываем строку из файла в переменную *s
    ifile.close(); 
}

int main() {
    setlocale(LC_ALL, "rus"); 

    string s; // Строка для хранения считанной информации
    getform(&s); // Считываем строку из файла "FILE1.txt" в переменную s
    string symb; // Строка для хранения символа
    getline(cin, symb); // Считываем символ с консоли в переменную symb
    int k; 

    cout << "Введите K: ";
    cin >> k; 

    for (int i = 0; i < s.length(); i++) { // Цикл для перебора символов строки s
        if (s[i] == symb[k]) { // Проверяем, равен ли символ в строке s символу с индексом k в строке symb
            int j;
            for (j = i; s[j - 1] != ' '; j--) {} // Определяем начало слова, в котором содержится найденный символ
            while (s[j] != ' ') { // Выводим символы слова до пробела
                cout << s[j++];
            }
        }
    }

    return 0; 
}
