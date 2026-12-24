#include <iostream> 
#include <fstream> // Подключаем заголовочный файл fstream для работы с файлами
#include <string> // Подключаем заголовочный файл string для работы со строками
using namespace std; 

void out(string s) {
    ofstream ofile("FILE2.txt"); // Создаем объект ofstream для записи в файл "FILE2.txt"
    ofile << s; // Записываем строку s в файл
    ofile.close(); 
}

string in() {
    ifstream ifile("FILE2.txt"); // Создаем объект ifstream для чтения из файла "FILE2.txt"
    string stroka;
    getline(ifile, stroka); // Считываем строку из файла в переменную line
    ifile.close(); 
    return stroka; // Возвращаем считанную строку
}

int main() {
    setlocale(LC_ALL, "rus"); // Устанавливаем локаль для поддержки русского языка
    string stroka;
    getline(cin, stroka); // Считываем строку с консоли в переменную line
    out(stroka); // Записываем строку в файл "FILE2.txt"
    string stroka2;
    stroka2 = in(); // Считываем строку из файла "FILE2.txt" в переменную line2
    for (int i = 0; i < stroka2.length(); i++) { // Цикл для перебора символов в строке
        if (isdigit(stroka2[i])) { // Проверяем, является ли символ цифрой
            cout << stroka2[i]; // Выводим цифру на консоль
        }
    }
    return 0; 
}
