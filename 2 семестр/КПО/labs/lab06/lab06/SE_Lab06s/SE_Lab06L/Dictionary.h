#include <cstring>
#include <iostream>
#define DICTNAMEMAXSIZE 20 // максимальный размер имени словаря
#define DICTMAXSIZE 100 // максимальная емкость словаря
#define ENTRYNAMEMAXSIZE 30 // максимальная длина имени в словаре

#define THROW01 "Create: превышен размер имени словаря"
#define THROW02 "Create: превышен размер максимальной емкости словаря"
#define THROW03 "AddEntry: переполнение словаря"
#define THROW04 "AddEntry: дублирование идентификатора"
#define THROW05 "GetEntry: не найден элемент"
#define THROW06 "DelEntry: не найден элемент"
#define THROW07 "UpdEntry: не найден элемент"
#define THROW08 "UpdEntry: дублирование идентификатора"


namespace Dictionary {
    struct Entry {
        int id;
        char name[ENTRYNAMEMAXSIZE];
    };

    struct Instance {
        int maxsize;
        char name[DICTNAMEMAXSIZE];
        int size;
        Entry* dictionary; // массив элементов словаря
    };

    Instance Create( // создать словарь
        const char name[DICTNAMEMAXSIZE], // имя словаря
        int size
    );
    void AddEntry( // добавить элемент словаря
        Instance& inst,
        Entry ed
    );

    void DelEntry( // удалить элемент словаря
        Instance& inst,
        int id
    );

    void UpdEntry( // изменить элемент словаря
        Instance& inst,
        int id,
        Entry new_ed
    );

    Entry GetEntry( // получить элемент словаря
        Instance inst,
        int id
    );

    void Print(Instance d);
    void Delete(Instance& d);
};