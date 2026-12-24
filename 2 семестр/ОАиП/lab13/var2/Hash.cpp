#include "Hash.h" 
#include <iostream> 

int HashFunction(int key, int size, int p) // Хеш-функция
{
    double key2 = 5 * ((0.6180339887499 * key) - int((0.6180339887499 * key))); // Вычисление нового ключа
    return (p + key) % size; // Возврат хеш-значения
}

int Next_hash(int hash, int size, int p) // Функция для определения следующего хеш-значения
{
    return (hash + 5 * p + 3 * p * p) % size; // Возврат следующего хеш-значения
}

int universal(int key, int size, int p) // Универсальная хеш-функция
{
    int h = 0, a = 314445, b = 37542; // Инициализация переменных для вычисления хеш-значения
    h = (a * h + key) % size; // Вычисление хеш-значения
    return (h < 0) ? (h + size) : h; // Возврат хеш-значения
}

Object create(int size, int(*getkey)(void*)) // Функция создания объекта хеш-таблицы
{
    return *(new Object(size, getkey)); // Возврат нового объекта хеш-таблицы
}

Object::Object(int size, int(*getkey)(void*)) // Конструктор 
{
    N = 0; // Инициализация количества элементов
    this->size = size; // Установка размера таблицы
    this->getKey = getkey; // Установка функции для получения ключа
    this->data = new void* [size]; // Выделение памяти под массив данных
    for (int i = 0; i < size; ++i) // Инициализация массива данных
        data[i] = NULL;
}

bool Object::insert(void* d) // Метод для вставки элемента в хеш-таблицу
{
    bool b = false; // Флаг успешной вставки
    if (N != size) // Проверка на заполненность таблицы
        for (int i = 0, t = getKey(d), j = universal(t, size, 0); i != size && !b; j = Next_hash(j, size, ++i)) // Цикл поиска пустой ячейки для вставки
            if (data[j] == NULL || data[j] == DEL) // Если ячейка пуста или помечена для удаления
            {
                data[j] = d; // Вставка элемента
                N++; // Увеличение количества элементов
                b = true; // Установка флага успешной вставки
            }
    return b; // Возврат результата вставки
}

int Object::searchInd(int key) // Метод поиска индекса элемента по ключу
{
    int t = -1; // Индекс элемента
    bool b = false; // Флаг успешного поиска
    if (N != 0) // Проверка наличия элементов в таблице
        for (int i = 0, j = universal(key, size, 0); data[j] != NULL && i != size && !b; j = universal(key, size, ++i)) // Цикл поиска элемента
            if (data[j] != DEL) // Если ячейка не помечена для удаления
                if (getKey(data[j]) == key) // Если ключ элемента совпадает с заданным
                {
                    t = j; // Установка индекса найденного элемента
                    b = true; // Установка флага успешного поиска
                }
    return t; // Возврат индекса элемента
}

void* Object::search(int key) // Метод поиска элемента по ключу
{
    int t = searchInd(key); // Поиск индекса элемента
    return (t >= 0) ? (data[t]) : (NULL); // Возврат найденного элемента или NULL, если элемент не найден
}

void* Object::deleteByKey(int key) // Метод удаления элемента по ключу
{
    int i = searchInd(key); // Поиск индекса элемента по ключу
    void* t = data[i]; // Сохранение указателя на удаляемый элемент
    if (t != NULL) // Если элемент найден
    {
        data[i] = DEL; // Пометка ячейки для удаления
        N--; // Уменьшение количества элементов
    }
    return t; // Возврат указателя на удаленный элемент
}

bool Object::deleteByValue(void* d) // Метод удаления элемента по значению
{
    return (deleteByKey(getKey(d)) != NULL); // Удаление элемента по ключу, возвращение true, если удаление успешно
}

void Object::scan(void(*f)(void*)) // Метод сканирования хеш-таблицы
{
    for (int i = 0; i < this->size; i++) // Цикл перебора всех ячеек таблицы
    {
        std::cout << " Элемент" << i; 
        if ((this->data)[i] == NULL) // Если ячейка пуста
            std::cout << "  Ключ" << std::endl; 
        else if ((this->data)[i] == DEL) // Если ячейка помечена для удаления
            std::cout << "  Значение" << std::endl; 
        else // Если ячейка содержит элемент
            f((this->data)[i]); // Вызов функции для обработки элемента
    }
}
