#include "Heap.h" 
#include <iostream> 
#include <iomanip> 

// Метод для вывода значения элемента AAA
void AAA::print()
{
    std::cout << x; 
}

// Метод для получения приоритета элемента AAA
int AAA::getPriority() const
{
    return x; 
}

// Пространство имен heap
namespace heap
{
    // Функция для создания объекта класса Heap
    Heap create(int maxsize, CMP(*f)(void*, void*))
    {
        return *(new Heap(maxsize, f)); // Возвращение нового объекта Heap
    }

    // Метод для получения индекса левого потомка элемента с индексом ix
    int Heap::left(int ix)
    {
        return (2 * ix + 1 >= size) ? -1 : (2 * ix + 1); // Вычисление индекса левого потомка
    }

    // Метод для получения индекса правого потомка элемента с индексом ix
    int Heap::right(int ix)
    {
        return (2 * ix + 2 >= size) ? -1 : (2 * ix + 2); // Вычисление индекса правого потомка
    }

    // Метод для получения индекса родительского элемента элемента с индексом ix
    int Heap::parent(int ix)
    {
        return (ix + 1) / 2 - 1; // Вычисление индекса родителя
    }

    // Метод для обмена элементов с индексами i и j
    void Heap::swap(int i, int j)
    {
        void* buf = storage[i]; // Временная переменная для хранения значения storage[i]
        storage[i] = storage[j]; // Замена значения storage[i] на storage[j]
        storage[j] = buf; // Присвоение storage[j] временного значения
    }

    // Метод для приведения кучи к куче с максимальным приоритетом (max-heap)
    void Heap::heapify(int ix)
    {
        int l = left(ix), r = right(ix), irl = ix; // Получение индексов левого и правого потомков
        if (l > 0)
        {
            if (isGreat(storage[l], storage[ix])) irl = l; // Проверка приоритета левого потомка
            if (r > 0 && isGreat(storage[r], storage[irl])) irl = r; // Проверка приоритета правого потомка
            if (irl != ix)
            {
                swap(ix, irl); // Обмен элементов, если потомок имеет больший приоритет
                heapify(irl); // Рекурсивный вызов для переупорядочивания поддерева
            }
        }
    }

    // Метод для добавления элемента в кучу
    void Heap::insert(void* x)
    {
        int i;
        if (!isFull())
        {
            storage[i = ++size - 1] = x; // Добавление элемента в хранилище кучи
            while (i > 0 && isLess(storage[parent(i)], storage[i]))
            {
                swap(parent(i), i); // Перемещение элемента вверх по куче для сохранения свойства кучи
                i = parent(i);
            }
        }
    }

    // Метод для извлечения максимального элемента из кучи
    void* Heap::extractMax()
    {
        void* rc = nullptr;
        if (!isEmpty())
        {
            rc = storage[0]; // Сохранение максимального элемента
            storage[0] = storage[size - 1]; // Замена корня кучи последним элементом
            size--; // Уменьшение размера кучи
            heapify(0); // Восстановление свойства кучи
        }
        return rc; // Возврат извлеченного элемента
    }

    // Метод для вывода значений элементов кучи на экран
    void Heap::scan(int i) const
    {
        int probel = 20; // Начальное значение отступа
        std::cout << '\n'; // Переход на новую строку
        if (size == 0)
            std::cout << "Куча пуста"; 
        for (int u = 0, y = 0; u < size; u++)
        {
            std::cout << std::setw(probel + 10) << std::setfill(' '); // Установка формата вывода
            ((AAA*)storage[u])->print(); // Вывод элемента кучи
            if (u == y)
            {
                std::cout << '\n'; 
                if (y == 0)
                    y = 2;
                else
                    y += y * 2; // Увеличение индекса уровня в два раза
            }
            probel /= 2; // Уменьшение отступа в два раза
        }
        std::cout << '\n'; 
    }

    // Метод для извлечения минимального элемента из кучи
    void Heap::extractMin()
    {
        if (!isEmpty())
        {
            void* rc = storage[0]; // Сохранение минимального элемента
            storage[0] = storage[size - 1]; // Замена корня кучи последним элементом
            size--; // Уменьшение размера кучи
            heapify(0); // Восстановление свойства кучи
            printf("Минимальный элемент удален\n"); 
        }
        else printf("Куча пуста!\n"); 
    }

    // Метод для извлечения элемента с индексом i из кучи
    void Heap::extractI(int i)
    {
        if (!isEmpty())
        {
            if (i <= size && i >= 0) {
                void* rc = storage[i]; // Сохранение извлекаемого элемента
                storage[i] = storage[size - 1]; // Замена элемента на последний элемент
                size--; // Уменьшение размера кучи
                heapify(0); // Восстановление свойства кучи
                printf("I-тый элемент удален\n"); 
            }
            else printf("Вы ввели не то число!"); 
        }
        else printf("Куча пуста!\n"); 
    }

    // Функция для объединения двух куч
    void UnionHeap(Heap* h1, Heap* h2)
    {
        for (int i = 0; i < h2->size; i++)
        {
            AAA* a = new AAA;
            a->x = ((AAA*)(h2->storage[i]))->x; // Создание нового элемента кучи
            h1->insert(a); // Добавление элемента в первую кучу
        }
    }
}
