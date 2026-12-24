#include <iostream>
#include <string>

using namespace std;

// Структура для элемента хеш-таблицы
struct HashElement {
    char key; // Ключ (буква)
    int count; // Количество встреч буквы в строке
};

// Класс для хранения и обработки хеш-таблицы
class HashTable {
private:
    static const int TableSize = 26; // Размер таблицы для хранения букв
    HashElement table[TableSize]; // Массив элементов хеш-таблицы

public:
    // Конструктор класса, инициализирующий хеш-таблицу
    HashTable() {
        for (int i = 0; i < TableSize; ++i) {
            table[i].key = 'a' + i; // Заполняем ключи буквами от 'a' до 'z'
            table[i].count = 0; // Устанавливаем количество встреч буквы в начало равным нулю
        }
    }

    // Метод для добавления буквы в хеш-таблицу
    void insert(char ch) {
        if (isalpha(ch)) { // Проверяем, является ли символ буквой
            ch = tolower(ch); // Приводим символ к нижнему регистру
            int index = ch - 'a'; // Вычисляем индекс для хранения буквы в таблице
            table[index].count++; // Увеличиваем количество встреч данной буквы
        }
    }

    // Метод для вывода содержимого хеш-таблицы
    void print() {
        cout << "Хеш-таблица букв и их количества в строке:" << endl;
        for (int i = 0; i < TableSize; ++i) {
            if (table[i].count > 0) { // Выводим только те буквы, которые встречались в строке
                cout << "'" << table[i].key << "': " << table[i].count << endl;
            }
        }
    }

    // Метод для поиска буквы в хеш-таблице
    bool search(char ch) {
        if (isalpha(ch)) { // Проверяем, является ли символ буквой
            ch = tolower(ch); // Приводим символ к нижнему регистру
            int index = ch - 'a'; // Вычисляем индекс для хранения буквы в таблице
            return table[index].count > 0; // Возвращаем true, если буква встречается в строке, иначе false
        }
        return false; 
    }
};


int main() {
    setlocale(LC_CTYPE, "Russian");
    string input;
    cout << "Введите строку: ";
    getline(cin, input); 

    HashTable ht; // Создаем объект класса HashTable для работы с хеш-таблицей
    for (char ch : input) { // Обрабатываем каждый символ введенной строки
        ht.insert(ch); // Добавляем символ в хеш-таблицу
    }

    ht.print(); // Выводим содержимое хеш-таблицы

    char letter;
    cout << "Введите букву для поиска: ";
    cin >> letter; // Получаем букву для поиска от пользователя

    if (ht.search(letter)) { // Проверяем, содержится ли введенная буква в хеш-таблице
        cout << "Буква '" << letter << "' найдена в строке." << endl; 
    }
    else {
        cout << "Буква '" << letter << "' не найдена в строке." << endl; 
    }

    return 0;
}
