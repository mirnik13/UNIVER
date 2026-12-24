#include <iostream> 
#include <string>

using namespace std;

// Структура для хранения информации о поезде
struct TRAIN {
    string destination; // Пункт назначения
    int trainNumber; // Номер поезда
    string departureTime; // Время отправления
};

int main() {
    setlocale(LC_CTYPE, "Russian"); 

    const int SIZE = 8; // Количество поездов
    TRAIN trains[SIZE]; // Массив для хранения информации о поездах

    // Функция для сравнения поездов по пункту назначения
    bool compareByDestination(const TRAIN & train1, const TRAIN & train2);

    // Ввод данных о поездах
    for (int i = 0; i < SIZE; i++) {
        cout << "Введите данные для поезда " << i + 1 << endl;
        cout << "Название пункта назначения: ";
        cin >> trains[i].destination;
        cout << "Номер поезда: ";
        cin >> trains[i].trainNumber;
        cout << "Время отправления: ";
        cin >> trains[i].departureTime;
    }

    // Сортировка поездов по пункту назначения
    for (int i = 0; i < SIZE - 1; i++) {
        for (int j = 0; j < SIZE - i - 1; j++) {
            if (trains[j].destination > trains[j + 1].destination) {
                TRAIN temp = trains[j];
                trains[j] = trains[j + 1];
                trains[j + 1] = temp;
            }
        }
    }

    string inputTime; // Время для поиска поездов
    cout << "Введите время для поиска поездов, отправляющихся после него: ";
    cin >> inputTime;

    bool found = false; // Флаг для обозначения найденных поездов

    // Поиск поездов, отправляющихся после введенного времени
    for (int i = 0; i < SIZE; i++) {
        if (trains[i].departureTime > inputTime) {
            cout << "Пункт назначения: " << trains[i].destination << endl;
            cout << "Номер поезда: " << trains[i].trainNumber << endl;
            cout << "Время отправления: " << trains[i].departureTime << endl;
            found = true;
        }
    }

    // Вывод сообщения, если поезда не найдены
    if (!found) {
        cout << "Поезды, отправляющиеся после введенного времени, не найдены." << endl;
    }

    return 0;
}

// Функция для сравнения поездов по пункту назначения
bool compareByDestination(const TRAIN& train1, const TRAIN& train2) {
    return train1.destination < train2.destination;
}
