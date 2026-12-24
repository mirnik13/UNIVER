#include "Hash.h" 
#include <windows.h> 
#include <iostream> 

using namespace std; 

// Определение структуры AAA для элементов хеш-таблицы
struct AAA {
    int key; // Ключ элемента
    char* mas; // Строка для хранения информации

    // Конструктор с параметрами для инициализации ключа и строки
    AAA(int k, char* z) {
        key = k;
        mas = z;
    }

    AAA() {} // Конструктор по умолчанию
};

// Функция для извлечения ключа элемента хеш-таблицы на основе суммы кодов символов строки
int key(void* d) {
    AAA* f = (AAA*)d; // Приведение указателя к типу AAA*
    int sum = 0; // Переменная для хранения суммы кодов символов
    for (int i = 0; i < strlen(f->mas); i++) {
        sum += f->mas[i]; // Суммирование кодов символов строки
    }
    return sum; // Возвращение суммы в качестве ключа
}

// Функция для вывода содержимого элемента хеш-таблицы
void AAA_print(void* d) {
    cout << " ключ: " << ((AAA*)d)->key << " - " << ((AAA*)d)->mas << endl; 
}

int main() {
    setlocale(LC_ALL, "rus"); 
    SetConsoleCP(1251); 
    SetConsoleOutputCP(1251); 

    // Создание объектов структуры AAA для тестирования хеш-таблицы
    AAA a1(1, (char*)"one"), a2(2, (char*)"two"), a3(4, (char*)"three"), a4(2, (char*)"four");

    int size = 10, choice, k; 
    cout << "Введите размер хеш-таблицы: ";
    cin >> size; 

    // Создание объекта хеш-таблицы с указанным размером и функцией извлечения ключа
    Object H = create(size, key);

    while (true) { 
        
        cout << "1 - Вывод хеш-таблицы" << endl;
        cout << "2 - Добавление элемента" << endl;
        cout << "3 - Удаление элемента" << endl;
        cout << "4 - Поиск элемента" << endl;
        cout << "0 - Выход" << endl;
        cout << "Сделайте выбор: ";
        cin >> choice; 

        switch (choice) {
        case 0:
            exit(0); // Выход из программы
        case 1:
            H.scan(AAA_print); // Вывод содержимого хеш-таблицы
            break;
        case 2: {
            // Добавление элемента
            AAA* a = new AAA; // Выделение памяти под новый элемент
            char time_per[20]; // Временный буфер для ввода ключа строкой
            char* str = new char[20]; // Выделение памяти под строку
            cout << "Введите ключ строкой: ";
            cin >> time_per; // Ввод ключа строкой

            k = 0;
            for (int i = 0; i < strlen(time_per); i++) {
                k += time_per[i]; // Вычисление ключа на основе суммы кодов символов
            }

            a->key = k; // Присвоение ключа новому элементу
            cout << "Введите строку: ";
            cin >> str;
            a->mas = str; // Присвоение строки новому элементу

            if (H.N == H.size) {
                cout << "Таблица заполнена" << endl; 
            }
            else {
                H.insert(a); // Вставка нового элемента в таблицу
            }
            break;
        }
        case 3: {
            // Удаление элемента
            cout << "Введите ключ для удаления: ";
            char element[20]; // Буфер для ввода ключа строкой
            cin >> element; // Ввод ключа для удаления

            k = 0;
            for (int i = 0; i < strlen(element); i++) {
                k += element[i]; // Вычисление ключа на основе суммы кодов символов
            }

            H.deleteByKey(k); // Удаление элемента по ключу
            break;
        }
        case 4: {
            // Поиск элемента
            cout << "Введите ключ для поиска: ";
            char element[20]; // Буфер для ввода ключа строкой
            cin >> element; // Ввод ключа для поиска

            k = 0;
            for (int i = 0; i < strlen(element); i++) {
                k += element[i]; // Вычисление ключа на основе суммы кодов символов
            }

            if (H.search(k) == NULL) {
                cout << "Элемент не найден" << endl; 
            }
            else {
                AAA_print(H.search(k)); // Вывод найденного элемента
            }
            break;
        }
        }
    }
    return 0;
}
