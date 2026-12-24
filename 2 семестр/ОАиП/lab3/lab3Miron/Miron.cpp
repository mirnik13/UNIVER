#include <iostream> 
#include <fstream> // Подключаем заголовочный файл fstream для работы с файлами
#include <string> // Подключаем заголовочный файл string для работы со строками

using namespace std; 

int countConsonants(const string& line) {
    int con = 0;
    for (char gl : line) {
        if (isalpha(gl) && tolower(gl) != 'a' && tolower(gl) != 'e' && tolower(gl) != 'y' && tolower(gl) != 'u' && tolower(gl) != 'i' && tolower(gl) != 'o') {
            con++;
        }
    }
    return con;
}

int main() {
    setlocale(LC_ALL, "rus"); 
    ifstream inFile("FILE1.txt"); // Создаем объект ifstream для чтения из файла "FILE1.txt"
    ofstream outFile("FILE2.txt"); // Создаем объект ofstream для записи в файл "FILE2.txt"

    if (!inFile || !outFile) { // Проверяем, удалось ли открыть файлы для чтения и записи
        cerr << "Не удалось открыть файл" << endl; // Выводим сообщение об ошибке
        return 1; // Завершаем программу с кодом ошибки
    }

    int N, K;
    cout << "Введите N и K: "; cin >> N >> K; // Вводим значения N и K с помощью ввода с консоли
    int conCount = 0; // Переменная для хранения количества согласных

    string line; // Строка для хранения считанной информации
    int currentLine = 0; // Переменная для отслеживания текущей строки

    while (currentLine < N - 1 && getline(inFile, line)) { // Цикл для пропуска строк до нужной позиции
        currentLine++;
    }

    while (currentLine < K && getline(inFile, line)) { // Цикл для записи строк в файл "FILE2.txt" и подсчета согласных
        outFile << line << endl; // Записываем строку в файл "FILE2.txt"
        conCount += countConsonants(line); // Увеличиваем счетчик согласных
        currentLine++;
    }

    cout << "Количество согласных в FILE2: " << conCount << endl; // Выводим количество согласных в файле "FILE2.txt"

    inFile.close(); 
    outFile.close(); 

    return 0; 
}
