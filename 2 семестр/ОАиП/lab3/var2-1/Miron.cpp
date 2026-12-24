#include <iostream> 
#include <fstream> // Подключаем заголовочный файл fstream для работы с файлами
#include <string> // Подключаем заголовочный файл string для работы со строками
#include <sstream> // Подключаем заголовочный файл sstream для работы со строковым потоком

using namespace std; 

int countVowels(string word) {
    int vowels = 0;
    for (int i = 0; i < word.length(); i++) { // Цикл для перебора символов в слове
        if (tolower(word[i]) == 'a' || tolower(word[i]) == 'e' || tolower(word[i]) == 'i' || tolower(word[i]) == 'o' || tolower(word[i]) == 'u') { // Проверяем, является ли символ гласным
            vowels++; 
        }
    }
    return vowels; // Возвращаем количество гласных в слове
}

int main() {
    setlocale(LC_ALL, "rus"); 
    ifstream inFile("FILE1.txt"); // Создаем объект ifstream для чтения из файла "FILE1.txt"
    ofstream outFile("FILE2.txt"); // Создаем объект ofstream для записи в файл "FILE2.txt"

    if (!inFile || !outFile) { // Проверяем, удалось ли открыть файлы для чтения и записи
        cerr << "Не удалось открыть файл" << endl; // Выводим сообщение об ошибке
        return 1; // Завершаем программу с кодом ошибки
    }

    string line; // Строка для хранения считанной информации
    int lineNumber = 0; // Счетчик номера строки
    int wordVow = 0; // Переменная для хранения наибольшего числа гласных в слове
    int wordMax = 0; // Номер слова с наибольшим числом гласных
    int wordNumber = 0; // Счетчик номера слова
    while (getline(inFile, line)) { // Цикл для чтения строк из файла "FILE1.txt"
        istringstream iss(line); // Создаем объект istringstream для работы со строковым потоком
        string word; // Строка для хранения извлеченного слова

        int wordCount = 0; // Счетчик количества слов в строке

        while (iss >> word) { // Цикл для извлечения слов из строки
            wordCount++; // Увеличиваем счетчик слов
            wordNumber++; // Увеличиваем счетчик номера слова
            int vowelsInWord = countVowels(word); // Получаем количество гласных в слове
            if (vowelsInWord > wordVow) { // Проверяем, больше ли количество гласных в текущем слове, чем в предыдущем слове с максимальным числом гласных
                wordVow = vowelsInWord; // Обновляем значение наибольшего числа гласных
                wordMax = wordNumber; // Обновляем номер слова с наибольшим числом гласных
            }
        }

        if (wordCount > 2) { // Проверяем, есть ли в строке более двух слов
            outFile << line << endl; // Записываем строку в файл "FILE2.txt"
        }

        lineNumber++; // Увеличиваем счетчик номера строки
    }

    cout << "Номер слова с наибольшим числом гласных: " << wordMax << endl; // Выводим номер слова с наибольшим числом гласных

    inFile.close(); // Закрываем файл для чтения
    outFile.close(); // Закрываем файл для записи

    return 0; 
}
