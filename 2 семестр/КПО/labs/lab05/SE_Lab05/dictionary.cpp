#include "dictionary.h"
#include "stdafx.h"
using namespace std;
namespace dictionary {
    // Функция создания нового экземпляра словаря
    Instance Create(const char name[DICTNAMEMAXSIZE], int size) {
        // Проверка на превышение максимальной длины имени
        if (strlen(name) > DICTNAMEMAXSIZE) {
            // Генерация исключения с сообщением THROW01
            throw(char*)THROW01;
        }
        // Проверка на превышение максимального размера словаря
        if (size > DICTMAXSIZE) {
            // Генерация исключения с сообщением THROW02
            throw(char*)THROW02;
        }
        // Создание нового экземпляра словаря
        Instance newDict{};
        // Копирование имени в новый словарь
        for (int i = 0; i < strlen(name); i++) {
            newDict.name[i] = name[i];
        }
        newDict.name[strlen(name)] = '\0';

        // Инициализация параметров словаря
        newDict.maxsize = size;
        newDict.size = 0;
        return newDict;
    }

    // Функция добавления новой записи в словарь
    void AddEntry(Instance& inst, Entry ed) {
        // Проверка на заполненность словаря
        if (inst.size == inst.maxsize)
            throw (char*)THROW03;
        // Проверка на уникальность id в словаре
        for (int i = 0; i < inst.size; i++) {
            if (ed.id == inst.dictionary[i]->id)
                throw (char*)THROW04;
        }
        // Создание новой записи в словаре
        inst.dictionary[inst.size] = new Entry();
        inst.dictionary[inst.size]->id = ed.id;
        // Копирование имени в новую запись
        for (int i = 0; i < strlen(ed.name); i++) {
            inst.dictionary[inst.size]->name[i] = ed.name[i];
        }
        inst.dictionary[inst.size]->name[strlen(ed.name)] = '\0';
        inst.size++;
    }

    // Функция удаления записи из словаря по id
    void DelEntry(Instance& inst, int id) {
        // Поиск записи по id и удаление ее из словаря
        bool isFound = false;
        for (int i = 0; i < inst.size; i++) {
            if (inst.dictionary[i]->id == id) {
                isFound = true;
                for (int j = i; j < inst.size; j++) {
                    inst.dictionary[j] = inst.dictionary[j + 1];
                }
                inst.size--;
                break;
            }
        }
        // Если запись не найдена, генерация исключения THROW06
        if (!isFound) throw THROW06;
    }

    // Функция получения записи из словаря по id
    Entry GetEntry(Instance inst, int id) {
        // Поиск записи по id и возвращение ее
        Entry getElement{};
        for (int i = 0; i < inst.size; i++) {
            if (id == inst.dictionary[i]->id) {
                getElement.id = inst.dictionary[i]->id;
                // Копирование имени из записи
                for (int j = 0; j < strlen(inst.dictionary[i]->name); j++)
                    getElement.name[j] = inst.dictionary[i]->name[j];
                getElement.name[strlen(inst.dictionary[i]->name)] = '\0';
                return getElement;
            }
        }
        // Если запись не найдена, генерация исключения THROW05
        throw (char*)THROW05;
    }

    // Функция обновления записи в словаре по id
    void UpdEntry(Instance& inst, int id, Entry new_ed) {
        // Поиск записи по id и обновление ее
        bool isFound = false;
        for (int i = 0; i < inst.size; i++) {
            if (inst.dictionary[i]->id == id) {
                // Проверка на уникальность id после обновления
                for (int j = i; j < inst.size; j++) {
                    if (new_ed.id == inst.dictionary[j]->id) {
                        throw (char*)THROW08;
                    }
                }
                isFound = true;
                // Обновление параметров записи
                inst.dictionary[i]->id = new_ed.id;
                strcpy_s(inst.dictionary[i]->name, new_ed.name);
                break;
            }
            // Проверка на уникальность id после обновления
            else if (new_ed.id == inst.dictionary[i]->id) {
                throw (char*)THROW08;
            }
        }
        // Если запись не найдена, генерация исключения THROW07
        if (!isFound) {
            throw (char*)THROW07;
        }
    }

    // Функция удаления всех записей из словаря
    void Delete(Instance& inst) {
        // Освобождение памяти и обнуление размера словаря
        for (int i = 0; i < inst.size; i++) {
            delete[] inst.dictionary[i];
        }
        inst.size = 0;
    }

    // Функция печати содержимого словаря
    void Print(Instance inst) {
        // Вывод названия словаря
        cout << "-------" << inst.name << "-------" << endl;
        // Перебор всех записей и их вывод
        for (int i = 0; i < inst.size; i++) {
            cout << inst.dictionary[i]->id << ' ';
            for (int j = 0; j < strlen(inst.dictionary[i]->name); j++) {
                cout << inst.dictionary[i]->name[j];
            }
            cout << endl;
        }
    }
}
