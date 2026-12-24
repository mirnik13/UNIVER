#include <iostream> 
#include <fstream> // Подключаем заголовочный файл fstream для работы с файлами
#include <string> // Подключаем заголовочный файл string для работы со строками
#include <stdio.h> // Подключаем заголовочный файл stdio.h для использования стандартных функций ввода/вывода

using namespace std; 

void open(string* s) {
    ofstream ofile("FILE1.txt"); // Создаем объект ofstream для записи в файл "FILE1.txt"
    if (!ofile.is_open()) { // Проверяем, удалось ли открыть файл
        cout << "Ошибка открытия файла FILE1.txt\n"; // Выводим сообщение об ошибке
    }
    ofile << *s; // Записываем строку *s в файл "FILE1.txt"
    ofile.close(); 
}

void getform(string* s) {
    ifstream ifile("FILE1.txt"); // Создаем объект ifstream для чтения из файла "FILE1.txt"
    if (!ifile.is_open()) { // Проверяем, удалось ли открыть файл
        cout << "Ошибка открытия файла FILE1.txt\n"; // Выводим сообщение об ошибке
    }
    getline(ifile, *s); // Считываем строку из файла в переменную *s
    ifile.close(); 
}

int main() {
    setlocale(LC_ALL, "rus"); 

    string s; // Строка для хранения введенной пользователем строки
    cout << "Введите строку: " << endl;
    getline(cin, s); // Считываем строку с консоли в переменную s
    open(&s); // Записываем строку в файл "FILE1.txt"
    getform(&s); // Считываем строку из файла "FILE1.txt" в переменную s

    int k; 
    cout << "Введите K: "; cin >> k; 
    cout << "Полученные строки: " << endl;
    for (int i = 0; i < k; i++) {
        cout << s[i]; // Выводим первые K символов строки
    }
    cout << endl;
    for (int i = k; i < s.length(); i++) {
        cout << s[i]; // Выводим оставшиеся символы строки
    }

    return 0; 
}
