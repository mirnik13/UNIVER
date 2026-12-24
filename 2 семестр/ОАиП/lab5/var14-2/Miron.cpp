#include <iostream>
#include <fstream>
#include <string>


using namespace std;

// Определение перечисления для типов размещения
enum AccommodationType {
    LUXURY,
    SINGLE,
    DOUBLE,
    TRIPLE,
    APARTMENT
};

// Структура для хранения информации о госте отеля
struct HotelGuest {
    string passportData;
    string lastName;
    string firstName;
    int arrivalDate;
    int departureDate;
    int roomNumber;
    AccommodationType accommodationType;
};

// Функция для ввода информации о госте
void inputGuestData(HotelGuest& guest) {
    cout << "Введите фамилию гостя: ";
    cin >> guest.lastName;
    cout << "Введите имя гостя: ";
    cin >> guest.firstName;
    cout << "Введите паспортные данные гостя: ";
    cin >> guest.passportData;
    cout << "Введите дату приезда (день месяца): ";
    cin >> guest.arrivalDate;
    cout << "Введите дату отъезда (день месяца): ";
    cin >> guest.departureDate;
    cout << "Введите номер комнаты: ";
    cin >> guest.roomNumber;

    int choice;
    cout << "Выберите тип размещения:\n";
    cout << "1. Люкс\n";
    cout << "2. Одноместный\n";
    cout << "3. Двухместный\n";
    cout << "4. Трехместный\n";
    cout << "5. Апартаменты\n";
    cin >> choice;

    switch (choice) {
    case 1:
        guest.accommodationType = LUXURY;
        break;
    case 2:
        guest.accommodationType = SINGLE;
        break;
    case 3:
        guest.accommodationType = DOUBLE;
        break;
    case 4:
        guest.accommodationType = TRIPLE;
        break;
    case 5:
        guest.accommodationType = APARTMENT;
        break;
    default:
        cout << "Некорректный выбор. Установлен тип размещения по умолчанию: Люкс\n";
        guest.accommodationType = LUXURY;
        break;
    }

    cin.ignore(); 
}

// Функция для вывода информации о госте
void displayGuestData(const HotelGuest& guest) {
    cout << "Фамилия: " << guest.lastName << endl;
    cout << "Имя: " << guest.firstName << endl;
    cout << "Паспортные данные: " << guest.passportData << endl;
    cout << "Дата приезда: " << guest.arrivalDate << endl;
    cout << "Дата отъезда: " << guest.departureDate << endl;
    cout << "Номер комнаты: " << guest.roomNumber << endl;
    cout << "Тип размещения: ";
    switch (guest.accommodationType) {
    case LUXURY:
        cout << "Люкс\n";
        break;
    case SINGLE:
        cout << "Одноместный\n";
        break;
    case DOUBLE:
        cout << "Двухместный\n";
        break;
    case TRIPLE:
        cout << "Трехместный\n";
        break;
    case APARTMENT:
        cout << "Апартаменты\n";
        break;
    }
}

// Функция для записи информации о госте в файл
void writeGuestDataToFile(const HotelGuest& guest, const string& filename) {
    ofstream file(filename, ios::app); 
    if (file.is_open()) {
        file << guest.lastName << " " << guest.firstName << " " << guest.passportData << " "
            << guest.arrivalDate << " " << guest.departureDate << " "
            << guest.roomNumber << " " << guest.accommodationType << endl;
        file.close();
        cout << "Данные успешно записаны в файл.\n";
    }
    else {
        cout << "Не удалось открыть файл для записи.\n";
    }
}

// Функция для чтения информации о гостях из файла
void readGuestDataFromFile(const string& filename) {
    ifstream file(filename);
    if (file.is_open()) {
        HotelGuest guest;
        int accommodationTypeInt;
        while (file >> guest.lastName >> guest.firstName >> guest.passportData
            >> guest.arrivalDate >> guest.departureDate
            >> guest.roomNumber >> accommodationTypeInt) {

            guest.accommodationType = static_cast<AccommodationType>(accommodationTypeInt);

            displayGuestData(guest);
            cout << endl;
        }

        file.close();
    }
    else {
        cout << "Не удалось открыть файл для чтения.\n";
    }
}

// Функция для поиска гостя по фамилии
void findGuestByLastName(const string& filename, const string& lastName) {
    ifstream file(filename);
    if (file.is_open()) {
        HotelGuest guest;
        bool found = false;  // Флаг для отслеживания нахождения гостя
        int accommodationTypeInt;
        // Чтение всех гостей из файла
        while (file >> guest.lastName >> guest.firstName >> guest.passportData
            >> guest.arrivalDate >> guest.departureDate
            >> guest.roomNumber >> accommodationTypeInt) {

            guest.accommodationType = static_cast<AccommodationType>(accommodationTypeInt);

            // Если фамилия гостя совпадает с искомой, выводим данные о госте и устанавливаем флаг в true
            if (guest.lastName == lastName) {
                displayGuestData(guest);
                found = true;
            }
        }

        file.close();
        // Если флаг так и остался false, значит, гость не был найден
        if (!found) {
            cout << "Гость с фамилией '" << lastName << "' не найден.\n";
        }
    }
    else {
        cout << "Не удалось открыть файл для чтения.\n";
    }
}

// Точка входа в программу
int main() {
    setlocale(LC_ALL, "RUS");  // Установка русской локализации

    string filename = "guests.txt";
    int choice;

    do {
        // Выводим меню пользователя
        cout << "\nМеню:\n";
        cout << "1. Добавить данные о госте\n";
        cout << "2. Вывести данные всех гостей\n";
        cout << "3. Поиск гостя по фамилии\n";
        cout << "4. Выйти\n";
        cout << "Выберите действие: ";
        cin >> choice;
        cin.ignore();  // Игнорирование остатка строки после последнего ввода (потенциально оставшегося символа новой строки)

        switch (choice) {
        case 1:
        {
            HotelGuest guest;
            inputGuestData(guest);  // Ввод данных о госте
            writeGuestDataToFile(guest, filename);  // Запись данных о госте в файл
        }
        break;
        case 2:
            cout << "Данные всех гостей:\n";
            readGuestDataFromFile(filename);  // Вывод данных всех гостей из файла
            break;
        case 3:
        {
            string lastName;
            cout << "Введите фамилию гостя для поиска: ";
            cin >> lastName;
            findGuestByLastName(filename, lastName);  // Поиск гостя по фамилии
        }
        break;
        case 4:
            cout << "Выход из программы.\n";
            break;
        default:
            cout << "Некорректный выбор.\n";
            break;
        }
    } while (choice != 4);  // Выход из цикла при выборе пункта "4. Выйти"

    return 0;
}

