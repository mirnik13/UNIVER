#pragma once // Предотвращает многократное включение заголовочного файла

#include <iostream> // Заголовок для потокового ввода-вывода
#include <cstring> // Заголовок для работы с строками
#include <cstdlib> // Заголовок для стандартных функций

// Макросы для максимальных размеров имени словаря, максимальной ёмкости словаря и имени записи
#define DICTNAMEMAXSIZE 20
#define DICTMAXSIZE 100
#define ENTRYNAMEMAXSIZE 30

// Макросы для текстов ошибок
#define THROW01 "Create: превышен размер имени словаря"
#define THROW02 "Create: превышен размер максимальной ёмкости словаря"
#define THROW03 "AddEntry: переполнение словаря"
#define THROW04 "AddEntry: дублирование идентификатора"
#define THROW05 "GetEntry: не найден элемент"
#define THROW06 "DelEntry: не найден элемент"
#define THROW07 "UpdEntry: не найден элемент"
#define THROW08 "UpdEntry: дублирование идентификатора"

// Пространство имён для словаря
namespace dictionary {
    // Структура записи в словаре
    struct Entry {
        int	id; // Идентификатор записи
        char name[ENTRYNAMEMAXSIZE]; // Имя записи
    };

    // Структура словаря
    struct Instance {
        char name[DICTNAMEMAXSIZE]; // Имя словаря
        int maxsize; // Максимальная ёмкость словаря
        int size; // Текущий размер словаря
        Entry* dictionary[DICTMAXSIZE]; // Массив указателей на записи
    };

    // Прототипы функций для работы со словарём
    Instance Create(const char name[DICTNAMEMAXSIZE], int size); // Создание словаря
    void AddEntry(Instance& inst, Entry ed); // Добавление записи в словарь
    void DelEntry(Instance& inst, int id); // Удаление записи из словаря
    void UpdEntry(Instance& inst, int id, Entry new_ed); // Обновление записи в словаре
    Entry GetEntry(Instance inst, int id); // Получение записи из словаря
    void Print(Instance d); // Вывод содержимого словаря
    void Delete(Instance& d); // Освобождение памяти, занятой словарём
}
