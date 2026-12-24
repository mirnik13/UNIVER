#include "stdafx.h"
#include <iostream>
#include "D:/Универ/2 семестр/КПО/лаб.раб/lab06/lab06/SE_Lab06s/SE_Lab06L/Dictionary.h"
#pragma comment(lib, "D:\\Универ\\2 семестр\\КПО\\лаб.раб\\lab06\\lab06\\SE_Lab06s\\Debug\\SE_Lab06L.lib")

using namespace std;
using namespace Dictionary;

int main() {
    setlocale(LC_ALL, "RUS");
#if( defined(TEST_CREATE_01) + defined(TEST_ADDENTRY_03) + defined(TEST_ADDENTRY_04) + defined(TEST_GETENTRY_05) + defined(TEST_DELENTRY_06) + defined(TEST_UPDENTRY_07) + defined(TEST_UPDENTRY_08) + defined(TEST_DICTIONARY) + defined(TEST_CREATE_02)) > 1
#error "Определено более одного макроса"
#endif
    try {
#ifdef TEST_CREATE_01
        Instance d = Create("VeryLongDictionaryName", 5); // Попытка создать словарь с очень длинным именем
#endif

#ifdef TEST_CREATE_02
        Instance d = Create("Dictionary", 101); // Попытка создать словарь с некорректным размером
#endif

#ifdef TEST_ADDENTRY_03
        Instance d = Create("Dictionary", 5);
        Entry e1 = { 1, "Entry1" }, e2 = { 2, "Entry2" }, e3 = { 3, "Entry3" }, e4 = { 4, "Entry4" }, e5 = { 5, "Entry5" }, e6 = { 6, "Entry6" };
        AddEntry(d, e1);
        AddEntry(d, e2);
        AddEntry(d, e3);
        AddEntry(d, e4);
        AddEntry(d, e5);
        AddEntry(d, e6);
#endif

#ifdef TEST_ADDENTRY_04
        Instance d = Create("Dictionary", 5);
        Entry e1 = { 1, "Entry1" }, e2 = { 2, "Entry2" }, e3 = { 3, "Entry3" };
        AddEntry(d, e1);
        AddEntry(d, e2);
        AddEntry(d, e3);
        AddEntry(d, e2); // Попытка добавить запись с дублирующимся идентификатором
#endif

#ifdef TEST_GETENTRY_05
        Instance d = Create("Dictionary", 5);
        Entry e1 = { 1, "Entry1" };
        AddEntry(d, e1);
        Entry ex = GetEntry(d, 2); // Попытка получить несуществующую запись
#endif

#ifdef TEST_GETENTRY_06
        Instance d = Create("Dictionary", 5);
        Entry e1 = { 1, "Entry1" };
        AddEntry(d, e1);
        DelEntry(d, 2); // Попытка удалить несуществующую запись
#endif

#ifdef TEST_UPDENTRY_07
        Instance d = Create("Dictionary", 5);
        Entry e1 = { 1, "Entry1" };
        AddEntry(d, e1);
        Entry newentry = { 2, "NewEntry2" };
        UpdEntry(d, 2, newentry); // Попытка обновить несуществующую запись
#endif

#ifdef TEST_UPDENTRY_08
        Instance d = Create("Dictionary", 2);
        Entry e1 = { 1, "Entry1" }, e2 = { 2, "Entry2" };
        AddEntry(d, e1);
        AddEntry(d, e2);
        UpdEntry(d, 1, e2); // дублирование идентификатора
        UpdEntry(d, 1, e2); // Повторная попытка обновить запись с дублирующимся идентификатором
#endif

#ifdef TEST_DICTIONARY
        Instance d1 = Create("Преподаватели", 7);
        cout << "-------- Преподаватели --------" << endl;
        Entry e1 = { 1, "Гладкий" }, e2 = { 2, "Веялкин" }, e3 = { 3, "Смелов" }, e4 = { 4, "Урбанович" }, e5 = { 5, "Пацей" }, e6 = { 6, "Гурин" }, e7 = { 7, "Карпенко" };
        AddEntry(d1, e1);
        AddEntry(d1, e2);
        AddEntry(d1, e3);
        AddEntry(d1, e4);
        AddEntry(d1, e5);
        AddEntry(d1, e6);
        AddEntry(d1, e7);

        Print(d1);

        Instance d2 = Create("Студенты", 7);
        cout << "-------- Студенты --------" << endl;
        Entry s1 = { 1, "Иванов" }, s2 = { 2, "Петров" }, s3 = { 3, "Сидоров" }, s4 = { 4, "Николаев" }, s5 = { 5, "Смирнова" }, s6 = { 6, "Козлова" }, s7 = { 7, "Васильева" };
        AddEntry(d2, s1);
        AddEntry(d2, s2);
        AddEntry(d2, s3);
        AddEntry(d2, s4);
        AddEntry(d2, s5);
        AddEntry(d2, s6);
        AddEntry(d2, s7);

        Print(d2);

        Entry newentry1 = { 34, "Новый Сидоров" };
        UpdEntry(d2, 3, newentry1);

        Entry newentry2 = { 59, "Новая Смирнова" };
        UpdEntry(d2, 5, newentry2);

        Print(d2);

        DelEntry(d2, 7);

        Print(d2);

        Delete(d2);
#endif
    }
    catch (const char* e) {
        cout << "Ошибка: " << e << endl;
    }

    return 0;
}
