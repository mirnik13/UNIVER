#include <iostream>
#include <string>

using namespace std;


enum AccommodationType {
    LUXURY = 0, // Тип размещения "Люкс"
    SINGLE = 2, // Тип размещения "Одноместный"
    DOUBLE = 27, // Тип размещения "Двухместный"
    TRIPLE, // Тип размещения "Трехместный" (значение автоматически увеличивается на 1)
    APARTMENT // Тип размещения "Апартаменты" (значение автоматически увеличивается на 1)
};


struct HotelGuest {
    string passportData; // Паспортные данные гостя
    unsigned int arrivalDate : 6; // День приезда (максимальное значение 63)
    unsigned int arrivalMonth : 4; // Месяц приезда (максимальное значение 15)
    unsigned int departureDate : 6; // День отъезда (максимальное значение 63)
    unsigned int departureMonth : 4; // Месяц отъезда (максимальное значение 15)
    int roomNumber; // Номер комнаты
    AccommodationType accommodationType; // Тип размещения
};

// Функция для ввода данных о госте
void inputGuestData(HotelGuest& guest) {
    cout << "Введите паспортные данные гостя: ";
    getline(cin, guest.passportData); 
    cout << "Введите дату приезда (день месяца): ";
    int date;
    cin >> date; 
    guest.arrivalDate = date;

    cout << "Введите месяц приезда: ";
    int month;
    cin >> month; 
    guest.arrivalMonth = month;

    cout << "Введите дату отъезда (день месяца): ";
    int Date;
    cin >> Date; 
    guest.departureDate = Date;

    cout << "Введите месяц отъезда: ";
    int Month;
    cin >> Month; 
    guest.departureMonth = Month;

    cout << "Введите номер комнаты: ";
    cin >> guest.roomNumber;
    // Функция для выбора типа размещения
    int choice;
    cout << "Выберите тип размещения:\n";
    cout << "1. Люкс\n";
    cout << "2. Одноместный\n";
    cout << "3. Двухместный\n";
    cout << "4. Трехместный\n";
    cout << "5. Апартаменты\n";
    cin >> choice;

    switch (choice) {
    case 0:
        guest.accommodationType = LUXURY;
        break;
    case 1:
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

// Функция для вывода данных о госте
void displayGuestData(const HotelGuest& guest) {
    cout << "Паспортные данные: " << guest.passportData << endl;
    cout << "Дата приезда: " << guest.arrivalDate << "." << guest.arrivalMonth << endl;
    cout << "Дата отъезда: " << guest.departureDate << "." << guest.departureMonth << endl;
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

// Функция для поиска гостей по дате приезда
void findGuestByArrivalDate(const HotelGuest guests[], int numGuests, int day, int month) {
    bool found = false;
    for (int i = 0; i < numGuests; ++i) {
        if (guests[i].arrivalDate == day && guests[i].arrivalMonth == month) {
            displayGuestData(guests[i]);
            found = true;
        }
    }
    if (!found) {
        cout << "Гости на указанную дату не найдены.\n";
    }
}

int main() {
    setlocale(LC_ALL, "RUS");

    const int MAX_GUESTS = 100;
    HotelGuest guests[MAX_GUESTS];
    int numGuests = 0;

    int choice;
    do {
        cout << "\nМеню:\n";
        cout << "1. Добавить данные о госте\n";
        cout << "2. Вывести данные всех гостей\n";
        cout << "3. Найти гостей по дате приезда\n";
        cout << "4. Выйти\n";
        cout << "Выберите действие: ";
        cin >> choice;
        cin.ignore(); // Очистка буфера ввода
        switch (choice) {
        case 1:
            // Добавление данных о госте
            if (numGuests < MAX_GUESTS) {
                inputGuestData(guests[numGuests]);
                numGuests++;
            }
            else {
                cout << "Превышено максимальное количество гостей.\n";
            }
            break;
        case 2:
            // Вывод данных всех гостей
            cout << "Данные всех гостей:\n";
            for (int i = 0; i < numGuests; ++i) {
                displayGuestData(guests[i]);
                cout << endl;
            }
            break;
        case 3:
            // Поиск гостей по дате приезда
            int day, month;
            cout << "Введите дату приезда для поиска (день месяца): ";
            cin >> day;
            cout << "Введите месяц приезда для поиска: ";
            cin >> month;
            findGuestByArrivalDate(guests, numGuests, day, month);
            break;
        case 4:
            cout << "Выход из программы.\n";
            break;
        default:
            cout << "Некорректный выбор.\n";
            break;
        }
    } while (choice != 4);

    return 0;
}
