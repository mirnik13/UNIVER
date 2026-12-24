#include "Hash.h" 
#include <windows.h> 
#include <iostream> 

using namespace std; 

// Определение структуры AAA для элементов хеш-таблицы
struct AAA {
    int key; // Ключ элемента
    char* mas; // Строка для хранения информации
    AAA(int k, char* z) : key(k), mas(z) {} // Конструктор для инициализации ключа и строки
    AAA() {} // Конструктор по умолчанию
};

// Функция для извлечения ключа элемента хеш-таблицы
int key(void* d) {
    AAA* f = (AAA*)d; // Приведение указателя к типу AAA*
    return f->key; // Возвращение ключа
}

// Функция для вывода содержимого элемента хеш-таблицы
void AAA_print(void* d) {
    cout << " ключ " << ((AAA*)d)->key << " - " << ((AAA*)d)->mas << endl; // Вывод ключа и строки
}

int main()
{
    setlocale(LC_ALL, "rus"); 
    SetConsoleCP(1251); 
    SetConsoleOutputCP(1251); 

    // Создание экземпляров структуры AAA для тестирования хеш-таблицы
    AAA a1(1, (char*)"one"), a2(2, (char*)"two"), a3(4, (char*)"three"), a4(2, (char*)"fo");

    int size = 10, choice, k; 
    cout << "Введите размер хеш-таблицы" << endl; 	
    cin >> size; 

    // Создание объекта хеш-таблицы с указанным размером и функцией извлечения ключа
    Object H = create(size, key);

    for (;;) // Бесконечный цикл для взаимодействия с пользователем
    {
        
        cout << "1 - вывод хеш-таблицы" << endl;
        cout << "2 - добавление элемента" << endl;
        cout << "3 - удаление элемента" << endl;
        cout << "4 - поиск элемента" << endl;
        cout << "0 - выход" << endl;
        cout << "сделайте выбор" << endl;
        cin >> choice; 

        switch (choice)
        {
        case 0:  exit(0); 
        case 1: H.scan(AAA_print);  
            break; // Вывод содержимого хеш-таблицы
        case 2: { // Добавление элемента
            AAA* a = new AAA; // Выделение памяти под новый элемент
            char* str = new char[20]; // Выделение памяти под строку
            cout << "введите ключ" << endl;	
            cin >> k; 
            a->key = k; // Присвоение ключа новому элементу
            cout << "введите строку" << endl; 
            cin >> str; 
            a->mas = str; // Присвоение строки новому элементу
            if (H.N == H.size) // Проверка на заполненность таблицы
                cout << "Таблица заполнена" << endl; 
            else
                H.insert(a); // Вставка нового элемента в таблицу
        } break;
        case 3: {  cout << "введите ключ для удаления" << endl; // Удаление элемента
            cin >> k;
            H.deleteByKey(k); // Удаление элемента по ключу
        }  break;
        case 4: {  cout << "введите ключ для поиска" << endl; // Поиск элемента
            cin >> k; // Ввод ключа для поиска
            if (H.search(k) == NULL)
                cout << "Элемент не найден" << endl; 
            else
                AAA_print(H.search(k)); // Вывод найденного элемента
        }  break;
        }
    }
    return 0;
}
