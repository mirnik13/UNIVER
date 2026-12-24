#include "Hash.h"
#include <iostream>

// Хеш-функция с постоянным коэффициентом (double hashing)
int HashFunction(int key, int size, int p) {
    double A = (sqrt(5.0f) - 1.0f) / 2.0f; // Постоянный коэффициент
    int k = key * A;
    return k % size; // Вычисление индекса по ключу
}

// Функция двойного хеширования
int Next_hash(int hash, int size, int p) {
    return (hash + 5 * p + 3 * p * p) % size; // Второе хеширование для поиска свободного места
}

// Конструктор объекта хеш-таблицы
Object::Object(int size, int(*getkey)(void*)) {
    N = 0;
    this->size = size;
    this->getKey = getkey;
    this->data = new void* [size]; // Массив указателей на элементы
    for (int i = 0; i < size; ++i) {
        data[i] = NULL; // Инициализация массива пустыми значениями
    }
}

// Вставка элемента в хеш-таблицу
bool Object::insert(void* d) {
    bool inserted = false;
    if (N != size) { // Проверка на заполненность таблицы
        int key = getKey(d);   // Получение ключа элемента
        for (int i = 0, j = HashFunction(key, size, 0); i != size && !inserted; j = Next_hash(j, size, ++i)) {
            // Поиск свободного места с помощью двойного хеширования
            if (data[j] == NULL || data[j] == DEL) {
                data[j] = d;
                N++;
                inserted = true;
            }
        }
    }
    return inserted;
}

// Поиск индекса элемента по ключу
int Object::searchInd(int key) {
    int index = -1;
    bool found = false;
    if (N != 0) {
        for (int i = 0, j = HashFunction(key, size, 0); data[j] != NULL && i != size && !found; j = HashFunction(key, size, ++i)) {
            // Поиск элемента по ключу с помощью двойного хеширования
            if (data[j] != DEL) {
                if (getKey(data[j]) == key) {
                    index = j;
                    found = true;
                }
            }
        }
    }
    return index;
}

// Поиск элемента по ключу
void* Object::search(int key) {
    int index = searchInd(key);
    return (index >= 0) ? (data[index]) : (NULL);
}

// Удаление элемента по ключу
void* Object::deleteByKey(int key) {
    int index = searchInd(key);
    void* t = data[index];
    if (t != NULL) {
        data[index] = DEL; // Отметка элемента как удаленного
        N--;
    }
    return t;
}

// Удаление элемента по значению
bool Object::deleteByValue(void* d) {
    return (deleteByKey(getKey(d)) != NULL);
}

// Вывод содержимого хеш-таблицы
void Object::scan(void(*f)(void*)) {
    for (int i = 0; i < this->size; i++) {
        std::cout << " Элемент " << i;
        if ((this->data)[i] == NULL) {
            std::cout << " пусто" << std::endl;
        }
        else if ((this->data)[i] == DEL) {
            std::cout << " удален " << std::endl;
        }
        else {
            f((this->data)[i]); // Вызов функции печати для элемента
        }
    }
}

// Универсальная хеш-функция (не используется в данном варианте)
int HashFunctionU(int key, int size, int p) {
    int h, a = 31415, b = 27183;
    for (h = 0; key != 0; key--, a = a * b % (size - 1))
        h = (a * h + key) % size;
    return (h < 0) ? (h + size) : h;
}
