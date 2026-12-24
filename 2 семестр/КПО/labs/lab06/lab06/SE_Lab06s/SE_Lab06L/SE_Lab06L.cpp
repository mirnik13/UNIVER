

#include "Dictionary.h" // Включение заголовочного файла словаря

using namespace std;
namespace Dictionary {

    Instance Create(const char* name, int size) { // Функция для создания нового экземпляра словаря.
        if (strlen(name) > DICTNAMEMAXSIZE) {
            throw THROW01;
        }
        if (size > DICTMAXSIZE) {
            throw THROW02;
        }
        Instance inst; // Создание экземпляра словаря
        strncpy_s(inst.name, name, DICTNAMEMAXSIZE); // Копирование имени в экземпляр словаря
        inst.maxsize = size;
        inst.size = 0;
        inst.dictionary = new Entry[size]; // Выделение памяти под словарь
        return inst;
    }

    void AddEntry(Instance& inst, Entry ed) { // Функция для добавления записи в словарь.
        if (inst.size > inst.maxsize) {
            throw THROW03;
        }
        for (int i = 0; i < inst.size; ++i) {
            if (inst.dictionary[i].id == ed.id) {
                throw THROW04;
            }
        }
        inst.dictionary[inst.size++] = ed; // Добавление новой записи в словарь
    }

    Entry GetEntry(Instance inst, int id) { // Функция для получения записи из словаря по идентификатору.
        for (int i = 0; i < inst.size; ++i) {
            if (inst.dictionary[i].id == id) {
                return inst.dictionary[i]; // Возвращение найденной записи
            }
        }
        throw THROW05;
    }


    void DelEntry(Instance& inst, int id) { // Функция для удаления записи из словаря по идентификатору.
        for (int i = 0; i < inst.size; ++i) {
            if (inst.dictionary[i].id == id) {
                for (int j = i; j < inst.size - 1; ++j) { // Сдвиг записей после удаляемой
                    inst.dictionary[j] = inst.dictionary[j + 1];
                }
                --inst.size; // Уменьшение размера словаря
                return;
            }
        }
        throw THROW06;
    }

    void UpdEntry(Instance& inst, int id, Entry new_ed) { // Функция для обновления записи в словаре.
        for (int i = 0; i < inst.size; ++i) {
            if (inst.dictionary[i].id == new_ed.id) {
                throw THROW08;
            }
            if (inst.dictionary[i].id == id) {
                inst.dictionary[i] = new_ed;
                return;
            }
        }
        throw THROW07;


    }

    void Print(Instance d) { // Функция для вывода всех записей словаря.
        for (int i = 0; i < d.size; ++i) {
            cout << d.dictionary[i].id << " " << d.dictionary[i].name << endl; // Вывод ID и имени каждой записи
        }
    }

    void Delete(Instance& d) { // Функция для освобождения памяти, выделенной под словарь.
        delete[] d.dictionary;
        d.size = 0; // Сброс размера словаря
        d.maxsize = 0; // Сброс максимального размера словаря
    }
};

