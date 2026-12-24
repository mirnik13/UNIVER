#include "Hash.h" 
#include <iostream> 

// Функция для вычисления хеша
int HashFunction(int key, int size, int p)
{
    double A;
    A = (sqrt(5.0f) - 1.0f) / 2.0f; 
    int k;
    k = key * A; // Вычисление хеша
    return k % size; // Возвращение значения хеша
}

// Функция для вычисления следующего хеша
int Next_hash(int hash, int size, int p)
{
    return  (hash + 5 * p + 3 * p * p) % size; // Возвращение значения следующего хеша
}

// Функция создания объекта хеш-таблицы
Object create(int size, int(*getkey)(void*))
{
    return *(new Object(size, getkey)); // Возвращение нового объекта хеш-таблицы
}

// Конструктор объекта хеш-таблицы
Object::Object(int size, int(*getkey)(void*))
{
    N = 0; // Инициализация количества элементов
    this->size = size; // Установка размера таблицы
    this->getKey = getkey; // Установка функции для получения ключа
    this->data = new void* [size]; // Выделение памяти под массив указателей
    for (int i = 0; i < size; ++i)
        data[i] = NULL; // Инициализация массива указателей значением NULL
}

// Метод для вставки элемента в хеш-таблицу
bool Object::insert(void* d)
{
    bool b = false;
    if (N != size)
        for (int i = 0, t = getKey(d), j = HashFunction(t, size, 0);
            i != size && !b;  j = Next_hash(j, size, ++i))
            if (data[j] == NULL || data[j] == DEL)
            {
                data[j] = d; // Вставка элемента
                N++; // Увеличение счетчика элементов
                b = true; // Установка флага успешной вставки
            }
    return b; // Возвращение результата операции вставки
}

// Метод для поиска индекса элемента в хеш-таблице
int Object::searchInd(int key)
{
    int t = -1;
    bool b = false;
    if (N != 0)
        for (int i = 0, j = HashFunction(key, size, 0); data[j] != NULL && i != size && !b; j = HashFunction(key, size, ++i))
            if (data[j] != DEL)
                if (getKey(data[j]) == key)
                {
                    t = j; // Установка индекса найденного элемента
                    b = true; // Установка флага успешного поиска
                }
    return t; // Возвращение индекса элемента (или -1, если элемент не найден)
}

// Метод для поиска элемента в хеш-таблице
void* Object::search(int key)
{
    int t = searchInd(key); // Поиск индекса элемента
    return (t >= 0) ? (data[t]) : (NULL); // Возвращение найденного элемента (или NULL, если элемент не найден)
}

// Метод для удаления элемента по ключу из хеш-таблицы
void* Object::deleteByKey(int key)
{
    int i = searchInd(key); // Поиск индекса элемента
    void* t = data[i]; // Сохранение найденного элемента
    if (t != NULL)
    {
        data[i] = DEL; // Установка флага удаления для элемента
        N--; // Уменьшение счетчика элементов
    }
    return t; // Возвращение удаленного элемента (или NULL, если элемент не найден)
}

// Метод для удаления элемента по значению из хеш-таблицы
bool Object::deleteByValue(void* d)
{
    return (deleteByKey(getKey(d)) != NULL); // Удаление элемента по ключу и возвращение результата удаления
}

// Метод для вывода содержимого хеш-таблицы
void Object::scan(void(*f)(void*))
{
    for (int i = 0; i < this->size; i++)
    {
        std::cout << " Элемент " << i;
        if ((this->data)[i] == NULL)
            std::cout << "  пусто" << std::endl; 
        else
            if ((this->data)[i] == DEL)
                std::cout << "  удален " << std::endl; 
            else
                f((this->data)[i]); // Вызов функции для обработки элемента
    }
}

// Функция для вычисления хеша методом универсального хеширования
int HashFunctionU(int key, int size, int p)
{
    int h, a = 31415, b = 27183;
    for (h = 0; key != 0; key--, a = a * b % (size - 1))
        h = (a * h + key) % size; // Вычисление хеша
    return (h < 0) ? (h + size) : h; // Возвращение значения хеша
}
