#include <iostream>
#include <string>
#include <algorithm> 

using namespace std;

// Структура для хранения информации о путевках в санаторий
struct SanatoriumVoucher {
    string name; // Название санатория
    string location; // Место
    string profile; // Профиль
    int numVouchers; // Количество путевок
};

const int MAX_VOUCHERS = 4; // Максимальное количество путевок
SanatoriumVoucher vouchers[MAX_VOUCHERS]; // Массив для хранения информации о путевках

// Функция для сравнения путевок по названию санатория
bool compareByName(const SanatoriumVoucher& a, const SanatoriumVoucher& b) {
    return a.name < b.name; // Сравнение по названию санатория
}

// Функция для ввода данных о путевках
void inputVouchers() {
    for (int i = 0; i < MAX_VOUCHERS; ++i) {
        cout << "Введите данные для путевки " << i + 1 << ":\n";
        cout << "Название санатория: ";
        cin >> vouchers[i].name;
        cout << "Место: ";
        cin >> vouchers[i].location;
        cout << "Профиль: ";
        cin >> vouchers[i].profile;
        cout << "Количество путевок: ";
        cin >> vouchers[i].numVouchers;
        cout << "\n";
    }
}

int main() {
    setlocale(LC_CTYPE, "Russian"); 

    inputVouchers(); // Ввод данных о путевках

    sort(vouchers, vouchers + MAX_VOUCHERS, compareByName); // Сортировка путевок по названию санатория

    // Вывод информации о путевках
    for (int i = 0; i < MAX_VOUCHERS; ++i) {
        cout << "Санаторий: " << vouchers[i].name << "\n";
        cout << "Место: " << vouchers[i].location << "\n";
        cout << "Профиль: " << vouchers[i].profile << "\n";
        cout << "Путевок: " << vouchers[i].numVouchers << "\n\n";
    }
}
