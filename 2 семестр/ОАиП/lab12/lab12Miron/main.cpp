#include <iostream> 
#include "Heap.h" 
using namespace std;
#define SecondHeapSize 5
// Определение функции сравнения для элементов AAA
heap::CMP cmpAAA(void* a1, void* a2)
{
    // Макросы для удобства доступа к полям объектов AAA
#define A1 ((AAA*)a1)
#define A2 ((AAA*)a2)

    heap::CMP rc = heap::EQUAL; // Инициализация результата сравнения

    // Сравнение значений x элементов AAA
    if (A1->x > A2->x)
        rc = heap::GREAT;
    else if (A2->x > A1->x)
        rc = heap::LESS;

    return rc; 
#undef A2
#undef A1
}

// Основная функция программы
int main()
{
    setlocale(LC_ALL, "rus"); 

    int k, choice; // Переменные для выбора действий и ввода значений

    // Создание объекта кучи h1 с пользовательской функцией сравнения
    heap::Heap h1 = heap::create(30, cmpAAA);

    // Бесконечный цикл для работы с кучей
    for (;;)
    {
        cout << "1 - вывод кучи на экран" << endl;
        cout << "2 - добавить элемент" << endl;
        cout << "3 - удалить максимальный элемент" << endl;
        cout << "4 - удалить минимальный элемент" << endl;
        cout << "5 - удалить i-тый элемент" << endl;
        cout << "6 - объединить две кучи" << endl;
        cout << "0 - выход" << endl;

        cin >> choice; 

       
        switch (choice)
        {
        case 0: 
            exit(0);
        case 1: // Вывод кучи на экран
            h1.scan(0);
            break;
        case 2: // Добавление элемента в кучу
        {
            AAA* a = new AAA;
            cout << "введите ключ" << endl;
            cin >> k; 
            a->x = k; // Установка значения x для элемента AAA
            h1.insert(a); // Добавление элемента в кучу
        }
        break;
        case 3: // Удаление максимального элемента из кучи
            h1.extractMax();
            break;
        case 4: // Удаление минимального элемента из кучи
            h1.extractMin();
            break;
        case 5: // Удаление i-того элемента из кучи
            printf("Введите номер элемента, который Вы хотите удалить: ");
            int n;
            scanf_s("%d", &n);
            h1.extractI(n);
            break;
        case 6: // Объединение двух куч
        {
            static heap::Heap h2 = heap::create(30, cmpAAA); // Создание второй кучи
            for (int i = 0; i < SecondHeapSize; i++)
            {
                AAA* b = new AAA;
                b->x = rand() % 20; // Генерация случайного значения x
                h2.insert(b); // Добавление элемента во вторую кучу
            }
            printf("Вторая куча создана автоматически. Ее содержимое:\n");
            h2.scan(0); // Вывод содержимого второй кучи на экран
            heap::UnionHeap(&h1, &h2); // Объединение куч
            printf("Содержимое итоговой кучи:\n");
            h1.scan(0); // Вывод содержимого итоговой кучи на экран
        }
        break;
        default: 
            cout << endl << "Введены некорретные данные!" << endl;
        }
    }
    return 0; 
}
