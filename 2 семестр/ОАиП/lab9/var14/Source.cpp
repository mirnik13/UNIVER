#include <iostream>
#include <fstream>
using namespace std;

const unsigned int NAME_SIZE = 30; // Максимальная длина имени
const unsigned int CITY_SIZE = 20; // Максимальная длина города

struct Address {
    char name[NAME_SIZE];        // Имя
    char city[CITY_SIZE];        // Город
    Address* next;               // Указатель на следующий элемент
    Address* prev;               // Указатель на предыдущий элемент
};

// Функция для добавления элемента в начало списка
void addXBegin(int x, Address** phead, Address** plast) {
    Address* newElement = new Address();
    newElement->next = *phead;
    if (*phead) {
        (*phead)->prev = newElement;
    }
    newElement->prev = NULL;
    *phead = newElement;

    newElement->name[0] = '\0'; // Очистка имени
    sprintf_s(newElement->city, "%d", x); // Запись значения x в город

    if (*plast == NULL) {
        *plast = newElement;
    }
}

// Функция для отображения меню
int menu(void) {
    char s[80];
    int c;
    cout << endl;
    cout << "1. Ввод имени" << endl;         // Ввести имя
    cout << "2. Удаление имени" << endl;       // Удалить имя
    cout << "3. Вывод на экран" << endl;       // Вывести список
    cout << "4. Поиск" << endl;                 // Найти имя
    cout << "5. Добавить в начало списка" << endl; // Добавить в начало
    cout << "6. Выход" << endl;                // Выйти
    cout << endl;

    do {
        cout << "Ваш выбор: ";
        cin.sync();
        gets_s(s);
        cout << endl;
        c = atoi(s);
    } while (c < 0 || c > 5);
    return c;
}

// Функция для добавления элемента в конец списка
void insert(Address* e, Address** phead, Address** plast) {
    Address* p = *plast;
    if (*plast == NULL) {
        e->next = NULL;
        e->prev = NULL;
        *plast = e;
        *phead = e;
        return;
    }
    else {
        p->next = e;
        e->next = NULL;
        e->prev = p;
        *plast = e;
    }
}

// Функция для создания нового элемента и ввода его значений
Address* setElement() {
    Address* temp = new Address();
    if (!temp) {
        cerr << "Ошибка выделения памяти" << endl;
        return NULL;
    }
    cout << "Введите имя: ";
    cin.getline(temp->name, NAME_SIZE - 1, '\n');
    cin.ignore(cin.rdbuf()->in_avail());
    cin.clear();
    cout << "Введите город: ";
    cin.getline(temp->city, CITY_SIZE - 1, '\n');
    cin.ignore(cin.rdbuf()->in_avail());
    cin.clear();
    temp->next = NULL;
    temp->prev = NULL;
    return temp;
}

// Функция для вывода списка на экран
void outputList(Address** phead, Address** plast) {
    Address* t = *phead;
    while (t) {
        cout << t->name << ' ' << t->city << endl;
        t = t->next;
    }
    cout << "" << endl;
}

// Функция для поиска элемента по имени
void find(char name[NAME_SIZE], Address** phead) {
    Address* t = *phead;
    while (t) {
        if (!strcmp(name, t->name)) break;
        t = t->next;
    }
    if (!t)
        cerr << "Имя не найдено" << endl;
    else
        cout << t->name << ' ' << t->city << endl;
}

// Функция для удаления элемента по имени
void delet(char name[NAME_SIZE], Address** phead, Address** plast) {
    Address* t = *phead;
    while (t) {
        if (!strcmp(name, t->name)) break;
        t = t->next;
    }
    if (!t)
        cerr << "Имя не найдено" << endl;
    else {
        if (*phead == t) {
            *phead = t->next;
            if (*phead)
                (*phead)->prev = NULL;
            else
                *plast = NULL;
        }
        else {
            t->prev->next = t->next;
            if (t != *plast)
                t->next->prev = t->prev;
            else
                *plast = t->prev;
        }
        delete t;
        cout << "Элемент удален" << endl;
    }
}

// Функция для запуска программы
int main(void) {
    Address* head = NULL; // Указатель на голову списка
    Address* last = NULL; // Указатель на хвост списка

    // Установка локали для русского языка
    setlocale(LC_CTYPE, "Rus");

    while (true) {
        switch (menu()) {
        case 1:
            insert(setElement(), &head, &last);
            break;

        case 2: {// Данный кейс мы используем для удаления узла из связанного списка
            char dname[NAME_SIZE]; // Объявление массива для хранения имени,которое нужно удалить
            cout << "Введите имя: ";
            cin.getline(dname, NAME_SIZE - 1, '\n');//Считывание введённого имени от пользователя
            cin.ignore(cin.rdbuf()->in_avail());
            cin.sync();
            delet(dname, &head, &last);// Удаление узла с указанным именем
        }
              break;

        case 3:
            outputList(&head, &last);
            break;

        case 4: {
            char fname[NAME_SIZE];
            cout << "Введите имя: ";
            cin.getline(fname, NAME_SIZE - 1, '\n');// Считывание введенного имени от пользователя
            cin.ignore(cin.rdbuf()->in_avail());// Игнорирование любых оставшихся символов в буфере ввода
            cin.sync();
            find(fname, &head);
        }
              break;

        case 5: {
            int x;
            cout << "Введите значение для города: ";
            cin >> x; 
            cin.ignore(cin.rdbuf()->in_avail()); // Очистка буфера ввода
            addXBegin(x, &head, &last);
        }
              break;

        case 6:
            exit(0);

        default:
            exit(1);
        }
    }

    return 0;
}
