#include <iostream>
#include <string>
#include <sstream>
#include <set>

using namespace std;

int main() {
    setlocale(LC_CTYPE, "Russian"); // Устанавливаем русскую локаль для корректного отображения сообщений

    // Два предложения
    string sentence1 = "Мирон Никита  зовут";
    string sentence2 = "Мирон Никита учится в  группе";

    istringstream iss1(sentence1); // Создаем поток для первого предложения
    istringstream iss2(sentence2); // Создаем поток для второго предложения
    string word;
    set<string> words2; // Множество для хранения слов из второго предложения

    // Заполняем множество слов из второго предложения
    while (iss2 >> word) {
        words2.insert(word);
    }

    string shortestWord; // Переменная для хранения самого короткого слова
    int shortestLength = INT_MAX; // Инициализируем длину самого короткого слова максимальным значением

    // Находим самое короткое слово из первого предложения, которого нет во втором предложении
    while (iss1 >> word) {
        if (words2.find(word) == words2.end() && word.length() < shortestLength) {
            shortestWord = word;
        }
    }

    // Выводим результат
    if (shortestWord.empty()) {
        cout << "Во втором предложении содержатся все слова из первого предложения." << endl;
    }
    else {
        cout << "Самое короткое слово из первого предложения, которого нет во втором предложении: " << shortestWord;
    }

    return 0;
}
