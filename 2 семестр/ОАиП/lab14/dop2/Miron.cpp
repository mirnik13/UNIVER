#include <iostream>
#include <fstream>
#include <vector>
#include <string>
#include <unordered_map>

using namespace std;

// Функция для вычисления хеш-кода слова
size_t getHashCode(const string& word, size_t tableSize) {
    size_t hash = 0;
    for (char c : word) {
        hash = (hash * 31 + c) % tableSize; // Вычисляем хеш-код по алгоритму хеширования
    }
    return hash;
}


int main() {
    setlocale(LC_CTYPE, "Russian"); 

    string filename;
    cout << "Введите имя текстового файла: ";
    cin >> filename; 

    ifstream file(filename); // Открываем текстовый файл
    if (!file.is_open()) {
        cout << "Ошибка открытия файла." << endl;
        return 1;
    }

    int tableSize;
    cout << "Введите размер хеш-таблицы: ";
    cin >> tableSize; 

    // Создаем хеш-таблицу для хранения слов с указанным размером
    unordered_map<size_t, vector<string>> hashTable;

    string word;
    // Считываем слова из файла и добавляем их в хеш-таблицу
    while (file >> word) {
        size_t hash = getHashCode(word, tableSize); // Вычисляем хеш-код для текущего слова
        hashTable[hash].push_back(word); // Добавляем слово в соответствующий вектор в хеш-таблице
    }

    // Выводим содержимое хеш-таблицы
    cout << "Хеш-таблица слов:" << endl;
    for (const auto& kvp : hashTable) {
        cout << "Хеш " << kvp.first << ":";
        for (const string& w : kvp.second) {
            cout << " " << w; // Выводим слова, хранящиеся в текущем векторе
        }
        cout << endl;
    }

    string searchWord;
    cout << "Введите слово для поиска: ";
    cin >> searchWord; 

    size_t searchHash = getHashCode(searchWord, tableSize); // Вычисляем хеш-код для слова поиска
    if (hashTable.count(searchHash) > 0) { // Проверяем, содержится ли в хеш-таблице вектор с таким хеш-кодом
        bool found = false;
        for (const string& w : hashTable[searchHash]) { // Ищем слово в соответствующем векторе
            if (w == searchWord) { 
                found = true;
                break;
            }
        }

        if (found) {
            cout << "Слово найдено." << endl; 
        }
        else {
            cout << "Слово не найдено." << endl; 
        }
    }
    else {
        cout << "Слово не найдено." << endl; 
    }

    char letterToDelete;
    cout << "Введите букву для удаления слов: ";
    cin >> letterToDelete; 

    size_t letterHash = getHashCode(string(1, letterToDelete), tableSize); // Вычисляем хеш-код для введенной буквы
    if (hashTable.count(letterHash) > 0) { // Проверяем, содержится ли в хеш-таблице вектор с таким хеш-кодом
        hashTable.erase(letterHash); // Удаляем вектор из хеш-таблицы
    }

    // Выводим содержимое хеш-таблицы после удаления слов, начинающихся с указанной буквы
    cout << "Хеш-таблица слов после удаления слов, начинающихся на букву '" << letterToDelete << "':" << endl;
    for (const auto& kvp : hashTable) {
        cout << "Хеш " << kvp.first << ":";
        for (const string& w : kvp.second) {
            cout << " " << w; // Выводим слова, хранящиеся в текущем векторе
        }
        cout << endl;
    }

    return 0;
}
