#include <iostream> 
#include <fstream> // Подключаем заголовочный файл fstream для работы с файлами
#include <sstream> // Подключаем заголовочный файл sstream для работы со строковым потоком
#include <string> // Подключаем заголовочный файл string для работы со строками

using namespace std; 

int main() {
    setlocale(LC_ALL, "rus"); 

    ifstream input_file("FILE1.txt"); // Создаем объект ifstream для чтения из файла "FILE1.txt"
    if (!input_file.is_open()) { // Проверяем, удалось ли открыть файл для чтения
        cerr << "Ошибка открытия файла FILE1.txt\n"; 
        return 1; // Завершаем программу с кодом ошибки
    }

    ofstream output_file("FILE2.txt"); // Создаем объект ofstream для записи в файл "FILE2.txt"
    if (!output_file.is_open()) { // Проверяем, удалось ли открыть файл для записи
        cerr << "Ошибка открытия файла FILE2.txt\n"; 
        return 1; // Завершаем программу с кодом ошибки
    }

    string line;
    while (getline(input_file, line)) { // Цикл для чтения строк из файла "FILE1.txt"
        istringstream iss(line); // Создаем объект istringstream для работы со строковым потоком
        string word;
        bool single_word = true; // Флаг для отслеживания одиночного слова
        while (iss >> word) { // Цикл для извлечения слов из строки
            if (iss >> word) { // Проверяем, есть ли еще слова в строке
                single_word = false; // Устанавливаем флаг, что строка содержит более одного слова
                break; // Прерываем цикл
            }
        }
        if (single_word) { // Проверяем, является ли строка одиночным словом
            output_file << line << endl; // Записываем строку в файл "FILE2.txt"
        }
    }

    input_file.close(); 
    output_file.close(); 

    ifstream file2("FILE2.txt"); // Создаем объект ifstream для чтения из файла "FILE2.txt"
    if (!file2.is_open()) { // Проверяем, удалось ли открыть файл для чтения
        cerr << "Ошибка открытия файла FILE2.txt для поиска слова из 5 символов\n"; 
        return 1; // Завершаем программу с кодом ошибки
    }

    string word;
    while (file2 >> word) { // Цикл для чтения слов из файла "FILE2.txt"
        if (word.size() >= 5) { // Проверяем, содержит ли слово 5 или более символов
            cout << "Найдено слово из 5 символов: " << word << endl; 
        }
    }

    file2.close(); 

    return 0; 
}
