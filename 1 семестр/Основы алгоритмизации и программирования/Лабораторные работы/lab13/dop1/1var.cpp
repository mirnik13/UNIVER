#include <iostream>
#include <sstream>
#include <vector>
#include <algorithm>
using namespace std;

int main()
{
    setlocale(LC_ALL, "rus"); // Устанавливаем русскую локаль для корректного отображения сообщений
    string sentence;
    cout << "Введите предложение: ";
    getline(cin, sentence); // Запрашиваем ввод предложения

    istringstream iss(sentence); // Создаем поток для разбиения предложения на слова
    vector<string> words; // Вектор для хранения слов
    string word;

    while (iss >> word) // Читаем слова из потока и добавляем их в вектор
    {
        words.push_back(word);
    }

    auto endIterator = unique(words.begin(), words.end()); // Используем алгоритм unique для удаления дубликатов
    words.erase(endIterator, words.end()); // Удаляем элементы, следующие за последним уникальным элементом

    for (const auto& uniqueWord : words) // Выводим уникальные слова
    {
        cout << uniqueWord << " ";
    }
}
