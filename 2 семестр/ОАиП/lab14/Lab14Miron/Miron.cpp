#include <iostream>
#include <vector>
#include <string>
#include <unordered_map>
#include <chrono> // Библиотека для работы с временем

using namespace std;
using namespace chrono;

// Структура, представляющая маршрут
struct Route {
    int routeNumber; // Номер маршрута
    string route;    // Название маршрута
};

// Класс для реализации хэш-таблицы
class HashTable {
private:
    unordered_map<int, Route> table; // Хэш-таблица для хранения маршрутов

    // Статический метод для хэширования ключа
    static size_t hash(int key) {
        size_t a = 12345; // Простые числа для хэширования
        size_t b = 34567;
        size_t c = 89012;
        return (a * key + b) % c; // Функция хэширования
    }

public:
    // Метод для вставки маршрута в хэш-таблицу
    void insert(int routeNumber, const string& route) {
        table[hash(routeNumber)] = { routeNumber, route }; // Вставка маршрута с использованием хэша
    }

    // Метод для поиска маршрута по его номеру
    Route* find(int routeNumber) {
        auto it = table.find(hash(routeNumber)); // Поиск маршрута по хэшу ключа
        if (it != table.end()) {
            return &it->second; // Возвращаем указатель на найденный маршрут
        }
        return nullptr; 
    }

    // Метод для тестирования скорости поиска маршрута
    void testSearch(int routeNumber) {
        auto start = high_resolution_clock::now(); // Замеряем время начала операции
        Route* route = find(routeNumber); // Поиск маршрута
        auto end = high_resolution_clock::now(); // Замеряем время окончания операции
        auto duration = duration_cast<microseconds>(end - start).count(); // Вычисляем длительность операции
        cout << "Поиск маршрута " << routeNumber << " занял " << duration << " микросекунд" << endl; 
        if (route) {
            cout << "Найденный маршрут: " << route->route << endl; 
        }
        else {
            cout << "Маршрут " << routeNumber << " не найден" << endl; 
        }
    }
};

int main() {
    setlocale(0, ""); 

    HashTable table; // Создаем объект хэш-таблицы

    // Добавляем несколько маршрутов в хэш-таблицу
    table.insert(1, "Гродно - Минск");
    table.insert(2, "Минск - Витебск");
    table.insert(3, "Витебск - Брест");
    table.insert(4, "Гомель - Гродно");
    table.insert(5, "Могилёв - Минск");

    // Тестируем скорость поиска нескольких маршрутов
    table.testSearch(1);
    table.testSearch(2);
    table.testSearch(3);
    table.testSearch(4);
    table.testSearch(5);

    return 0; 
}
