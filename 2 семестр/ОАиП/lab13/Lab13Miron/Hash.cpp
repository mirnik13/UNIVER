#include "Hash.h"
#include <iostream>

// Хеш-функция
int HashFunction(int key, int size, int p)
{
    double key2 = 5 * ((0.6180339887499 * key) - int((0.6180339887499 * key)));
    return (p + key) % size;
}

// Умножительная функция хеширования
int Multiplicative(int key, int size, int p)
{
    double const c = 0.6180339887499;
    return floor(size * (key * c - floor(key * c)));
}

// Функция хеширования по модулю
int Modul(int key, int size, int p)
{
    return key % size;
}

// Следующая хеш-функция 
int Next_hash(int hash, int size, int p)
{
    return (hash + 5 * p + 3 * p * p) % size;
}

// Функция создания объекта
Object create(int size, int(*getkey)(void*))
{
    return *(new Object(size, getkey));
}

// Конструктор 
Object::Object(int size, int(*getkey)(void*))
{
    N = 0;
    this->size = size;
    this->getKey = getkey;
    this->data = new void* [size];
    for (int i = 0; i < size; ++i)
        data[i] = NULL;
}

// Функция вставки с использованием умножительной хеш-функции
bool Object::insertMul(void* d)
{
    bool b = false;
    if (N != size)
        for (int i = 0, t = getKey(d), j = Multiplicative(t, size, 0);
            i != size && !b; j = Next_hash(j, size, ++i))
            if (data[j] == NULL || data[j] == DEL)
            {
                data[j] = d;
                N++;
                b = true;
            }
    return b;
}

// Функция вставки с использованием хеш-функции по модулю
bool Object::insertMod(void* d)
{
    bool b = false;
    if (N != size)
        for (int i = 0, t = getKey(d), j = Modul(t, size, 0);
            i != size && !b; j = Next_hash(j, size, ++i))
            if (data[j] == NULL || data[j] == DEL)
            {
                data[j] = d;
                N++;
                b = true;
            }
    return b;
}

// Поиск индекса с использованием умножительной хеш-функции
int Object::searchInd(int key)
{
    int t = -1;
    bool b = false;
    if (N != 0)
        for (int i = 0, j = Multiplicative(key, size, 0); data[j] != NULL && i != size && !b;
            j = Multiplicative(key, size, ++i))
            if (data[j] != DEL)
                if (getKey(data[j]) == key)
                {
                    t = j;
                    b = true;
                }
    return t;
}

// Поиск элемента по ключу
void* Object::search(int key)
{
    int t = searchInd(key);
    return (t >= 0) ? (data[t]) : (NULL);
}

// Удаление элемента по ключу
void* Object::deleteByKey(int key)
{
    int i = searchInd(key);
    void* t = data[i];
    if (t != NULL)
    {
        data[i] = DEL;
        N--;
    }
    return t;
}

// Удаление элемента по его значению
bool Object::deleteByValue(void* d)
{
    return (deleteByKey(getKey(d)) != NULL);
}

// Перебор всех элементов и выполнение функции над каждым
void Object::scan(void(*f)(void*))
{
    for (int i = 0; i < this->size; i++)
    {
        std::cout << " Элемент " << i;
        if ((this->data)[i] == NULL)
            std::cout << " Пусто!" << std::endl;
        else
            if ((this->data)[i] == DEL)
                std::cout << " Удален" << std::endl;
            else
                f((this->data)[i]);
    }
}
