#include "dictionary.h"
#include "stdafx.h"
#include <windows.h>

// Проверка на наличие только одного макроса теста
#if (defined TEST_CREATE_01 && defined TEST_CREATE_02) || (defined TEST_CREATE_01 && defined TEST_ADDENTRY_03) || (defined TEST_CREATE_01 && defined TEST_ADDENTRY_04) || (defined TEST_CREATE_01 && defined TEST_GETENTRY_05) || (defined TEST_CREATE_01 && defined TEST_DELENTRY_06) || \
(defined TEST_CREATE_01 && defined TEST_UPDENTRY_07) || (defined TEST_CREATE_01 && defined TEST_UPDENTRY_08) || (defined TEST_CREATE_01 && defined TEST_DICTIONARY) || (defined TEST_CREATE_02 && defined TEST_ADDENTRY_03) || (defined TEST_CREATE_02 && defined TEST_ADDENTRY_04) || \
(defined TEST_CREATE_02 && defined TEST_GETENTRY_05) || (defined TEST_CREATE_02 && defined TEST_DELENTRY_06) || (defined TEST_CREATE_02 && defined TEST_UPDENTRY_07) || (defined TEST_CREATE_02 && defined TEST_UPDENTRY_08) || (defined TEST_CREATE_02 && defined TEST_DICTIONARY) || \
(defined TEST_ADDENTRY_03 && defined TEST_ADDENTRY_04) || (defined TEST_ADDENTRY_03 && defined TEST_GETENTRY_05) || (defined TEST_ADDENTRY_03 && defined TEST_DELENTRY_06) || (defined TEST_ADDENTRY_03 && defined TEST_UPDENTRY_07) || (defined TEST_ADDENTRY_03 && defined TEST_UPDENTRY_08) || \
(defined TEST_ADDENTRY_03 && defined TEST_DICTIONARY) || (defined TEST_ADDENTRY_04 && defined TEST_GETENTRY_05) || (defined TEST_ADDENTRY_04 && defined TEST_DELENTRY_06) || (defined TEST_ADDENTRY_04 && defined TEST_UPDENTRY_07) || (defined TEST_ADDENTRY_04 && defined TEST_UPDENTRY_08) || \
(defined TEST_ADDENTRY_04 && defined TEST_DICTIONARY) || (defined TEST_GETENTRY_05 && defined TEST_DELENTRY_06) || (defined TEST_GETENTRY_05 && defined TEST_UPDENTRY_07) || (defined TEST_GETENTRY_05 && defined TEST_UPDENTRY_08) || (defined TEST_GETENTRY_05 && defined TEST_DICTIONARY) || \
(defined TEST_DELENTRY_06 && defined TEST_UPDENTRY_07) || (defined TEST_DELENTRY_06 && defined TEST_UPDENTRY_08) || (defined TEST_DELENTRY_06 && defined TEST_DICTIONARY) || (defined TEST_UPDENTRY_07 && defined TEST_UPDENTRY_08) || (defined TEST_UPDENTRY_07 && defined TEST_DICTIONARY) || (defined TEST_UPDENTRY_08 && defined TEST_DICTIONARY)
#error Определено слишком много макроссов
#endif

// Основная функция
int main() {
    setlocale(LC_ALL, "rus");
    try {
        // Тестирование функции создания словаря с превышением длины имени
#ifdef TEST_CREATE_01
        Instance test1 = Create("ddddddddddddddd", 5);
#endif
        // Тестирование функции создания словаря с превышением размера словаря
#ifdef TEST_CREATE_02
        Instance test2 = Create((char*)"test", 100000000000);
#endif
        // Тестирование функции добавления записи в словарь с полным словарем
#ifdef TEST_ADDENTRY_03
        Instance test3 = Create((char*)"test", 0);
        Entry en_test3 = { 1,"dddddddd" };
        AddEntry(test3, en_test3);
#endif
        // Тестирование функции добавления записи в словарь с повторяющимся id
#ifdef TEST_ADDENTRY_04 
        Instance test4 = Create((char*)"test", 0);
        Entry en_test4 = { 1,"dddddddd" };
        AddEntry(test4, en_test4);
        AddEntry(test4, en_test4);
#endif
        // Тестирование функции получения записи из словаря с несуществующим id
#ifdef TEST_GETENTRY_05
        Instance test5 = Create((char*)"test", 0);
        Entry en_test5 = { 1,"dddddd" };
        AddEntry(test5, en_test5);
        GetEntry(test5, 2);
#endif
        // Тестирование функции удаления записи из словаря с несуществующим id
#ifdef TEST_GETENTRY_06
        Instance test6 = Create((char*)"test", 0);
        Entry en_test6 = { 1,"zzzzzz" };
        AddEntry(test6, en_test6);
        DelEntry(test6, 2);
#endif
        // Тестирование функции обновления записи в словаре с несуществующим id
#ifdef TEST_UPDENTRY_07
        Instance test7 = Create((char*)"TEST", 5);
        Entry test_e7 = { 1,"aaaaaaaaa" }, test_upd_e7 = { 2,"zzzzzzzz" };
        AddEntry(test7, test_e7);
        UpdEntry(test7, 3, test_upd_e7);
#endif
        // Тестирование функции обновления записи в словаре с повторяющимся id
#ifdef TEST_UPDENTRY_08
        Instance test8 = Create((char*)"TEST", 5);
        Entry test_e8 = { 1,"aaaaaaaaa" }, test_upd_e8 = { 1,"zzzzzzzz" };
        AddEntry(test8, test_e8);
        UpdEntry(test8, 1, test_upd_e8);
#endif
        // Тестирование работы с пользовательским словарем
#ifdef TEST_DICTIONARY
        // Создание и заполнение словаря "Преподаватели"
        dictionary::Instance d1 = dictionary::Create("Преподаватели", 5);
        dictionary::Entry e1 = { 1, "Гладкий" }, e2 = { 2, "Веялкин" },
            e3 = { 3, "Смелов" }, e4 = { 4, "Урбанович" }, e5 = { 5, "Пацей" };
        dictionary::AddEntry(d1, e1);
        dictionary::AddEntry(d1, e2);
        dictionary::AddEntry(d1, e3);
        dictionary::AddEntry(d1, e4);
        // Получение и печать записи с id=4 из словаря
        dictionary::Entry ex2 = dictionary::GetEntry(d1, 4);
        dictionary::Print(d1);
        // Удаление записи с id=2 из словаря и печать его содержимого
        dictionary::DelEntry(d1, 2);
        dictionary::Print(d1);
        // Обновление записи с id=3 в словаре и печать его содержимого
        dictionary::Entry newEntry1 = { 6, "Гурин" };
        dictionary::UpdEntry(d1, 3, newEntry1);
        dictionary::Print(d1);
        // Создание и заполнение словаря "Cтуденты"
        dictionary::Instance d2 = { "Cтуденты", 5 };
        dictionary::Entry s1 = { 1, "Иванов" }, s2 = { 2, "Петров" }, s3 = { 3, "Сидоров" }, s4 = { 4, "Фёдоров" };
        dictionary::AddEntry(d2, s1);
        dictionary::AddEntry(d2, s2);
        dictionary::AddEntry(d2, s3);
        dictionary::AddEntry(d2, s4);
        // Обновление записи с id=3 в словаре и печать его содержимого
        dictionary::Entry newEntry2 = { 5, "Николаев" };
        dictionary::Print(d2);
        dictionary::UpdEntry(d2, 3, newEntry2);
        dictionary::Print(d2);
        // Удаление записи с id=2 из словаря и печать его содержимого
        dictionary::DelEntry(d2, 2);
        dictionary::Print(d2);
        // Очистка словарей
        Delete(d1);
        Delete(d2);
#endif
    }
    // Обработка исключений
    catch (char* e) {
        std::cout << e << std::endl;
    }
}
