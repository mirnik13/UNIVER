#include <iostream> 
#include <fstream> // Подключаем заголовочный файл fstream для работы с файлами
#include <string> // Подключаем заголовочный файл string для работы со строками
#include <sstream> // Подключаем заголовочный файл sstream для работы со строковым потоком
using namespace std; // Используем пространство имен std для упрощения доступа к стандартным функциям и объектам

int main() {
    setlocale(LC_ALL, "rus"); 
    ifstream inFile("FILE1.txt"); // Создаем объект ifstream для чтения из файла "FILE1.txt"
    ofstream outFile("FILE2.txt"); // Создаем объект ofstream для записи в файл "FILE2.txt"

    if (!inFile || !outFile) { // Проверяем, удалось ли открыть файлы для чтения и записи
        cerr << "Не удалось открыть файл" << endl;
        return 1; // Завершаем программу с кодом ошибки
    }

    int N = 4; 
    string line; // Строка для хранения считанной информации
    int currentLine = 0; // Переменная для отслеживания текущей строки
    while (currentLine < N - 1 && getline(inFile, line)) { // Цикл для пропуска строк до нужной позиции
        currentLine++;
    }

    while (getline(inFile, line)) { // Цикл для записи оставшихся строк в файл "FILE2.txt"
        outFile << line << endl; // Записываем строку в файл "FILE2.txt"
    }

    inFile.close(); 
    outFile.close(); 

    ifstream iFile("FILE2.txt"); // Создаем объект ifstream для чтения из файла "FILE2.txt"
    string s; // Строка для хранения считанной информации
    int lastLen; // Переменная для хранения длины последнего слова
    while (getline(iFile, s)) { // Цикл для чтения строк из файла "FILE2.txt"
        istringstream iss(s); // Создаем объект istringstream для работы со строковым потоком
        string word; // Строка для хранения извлеченного слова
        while (iss >> word) { // Цикл для извлечения слов из строки
            lastLen = word.length(); // Обновляем значение длины последнего слова
        }
    }
    iFile.close(); 
    cout << "Длина последнего слова в FILE2: " << lastLen; // Выводим длину последнего слова

    return 0; 
}
