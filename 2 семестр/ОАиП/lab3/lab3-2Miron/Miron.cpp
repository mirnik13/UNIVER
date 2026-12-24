#include <iostream> 
#include <fstream> // Подключаем заголовочный файл fstream для работы с файлами
#include <string> // Подключаем заголовочный файл string для работы со строками
#include <sstream> // Подключаем заголовочный файл sstream для работы со строковым потоком
using namespace std; 

void out(string s) {
    ofstream ofile("FILE2.txt"); // Создаем объект ofstream для записи в файл "FILE2.txt"
    ofile << s; // Записываем строку s в файл "FILE2.txt"
    ofile.close(); 
}

string in() {
    ifstream ifile("FILE2.txt"); // Создаем объект ifstream для чтения из файла "FILE2.txt"
    string line;
    getline(ifile, line); // Считываем строку из файла в переменную line
    ifile.close(); // Закрываем файл
    return line; // Возвращаем считанную строку
}

int main() {
    setlocale(LC_ALL, "rus"); 
    string line;
    getline(cin, line); // Считываем строку с консоли в переменную line
    out(line); // Записываем строку в файл "FILE2.txt"
    string line2;
    line2 = in(); // Считываем строку из файла "FILE2.txt" в переменную line2
    istringstream iss(line2); // Создаем объект istringstream для работы со строковым потоком
    string group;
    while (iss >> group) { // Цикл для извлечения слов из строки
        if (group.length() % 2 == 0) // Проверяем, является ли длина слова четной
            cout << group << " "; // Выводим слово на консоль, если его длина четная
    }
    return 0; 
}
