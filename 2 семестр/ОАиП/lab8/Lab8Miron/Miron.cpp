#include <iostream>
using namespace std;

const int MAX_SIZE = 100;

class Queue {
private:
    int arr[MAX_SIZE]; // Массив для хранения элементов очереди
    int front; // Индекс переднего элемента очереди
    int rear; // Индекс заднего элемента очереди
    int size; // Текущий размер очереди

public:
    Queue() {
        front = 0; // Изначально передний элемент указывает на начало массива
        rear = -1; // Изначально задний элемент неопределен
        size = 0; // Изначально очередь пуста
    }

    void enqueue(int value) {
        if (size == MAX_SIZE) { // Проверка на переполнение очереди
            cout << "Очередь переполнена. Невозможно добавить элемент." << endl;
            return;
        }

        rear = (rear + 1) % MAX_SIZE; // Индекс заднего элемента циклически увеличивается
        arr[rear] = value; // Добавление элемента в очередь
        size++; // Увеличение размера очереди
    }

    void dequeue() {
        if (size == 0) { // Проверка на пустоту очереди
            cout << "Очередь пуста. Невозможно удалить элемент." << endl;
            return;
        }

        front = (front + 1) % MAX_SIZE; // Индекс переднего элемента циклически увеличивается
        size--; // Уменьшение размера очереди
    }

    int getFront() {
        if (size == 0) { // Проверка на пустоту очереди
            cout << "Очередь пуста." << endl;
            return -1; // Возвращаем -1 как индикатор ошибки
        }

        return arr[front]; // Возвращаем значение переднего элемента
    }

    int getSize() {
        return size; // Возвращаем размер очереди
    }

    int getMaxElement() {
        if (size == 0) { // Проверка на пустоту очереди
            cout << "Очередь пуста." << endl;
            return -1; // Возвращаем -1 как индикатор ошибки
        }

        int maxElement = arr[front]; // Инициализация максимального элемента значением переднего элемента
        for (int i = 1; i < size; i++) { // Проходим по остальным элементам очереди
            int index = (front + i) % MAX_SIZE; // Вычисляем индекс текущего элемента
            if (arr[index] > maxElement) { // Если текущий элемент больше максимального
                maxElement = arr[index]; // Обновляем максимальный элемент
            }
        }

        return maxElement; // Возвращаем максимальный элемент
    }
};

int main() {
    setlocale(0, ""); 
    Queue myQueue; // Создание объекта очереди
    int maxSize;

    cout << "Введите максимальный размер очереди: ";
    cin >> maxSize; // Ввод максимального размера очереди

    int choice;
    while (true) {
        cout << "\nМеню:\n";
        cout << "1. Добавить элемент в очередь\n";
        cout << "2. Вывести элементы очереди до первого нулевого\n";
        cout << "3. Вывести размер оставшейся очереди\n";
        cout << "4. Найти максимальный элемент очереди\n";
        cout << "0. Выход\n";
        cin >> choice;

        switch (choice) {
        case 1: {
            int value;
            cout << "Введите элемент для добавления в очередь: ";
            cin >> value; // Ввод элемента для добавления
            myQueue.enqueue(value); // Добавление элемента в очередь
            break;
        }
        case 2:
            cout << "Элементы очереди до первого нуля: ";
            while (myQueue.getSize() > 0 && myQueue.getFront() != 0) { // Вывод элементов до первого нуля
                cout << myQueue.getFront() << " ";
                myQueue.dequeue(); // Удаление элемента из очереди
            }
            cout << endl;
            break;
        case 3:
            cout << "Размер оставшейся очереди: " << myQueue.getSize() << endl; // Вывод размера очереди
            break;
        case 4: {
            int maxElement = myQueue.getMaxElement(); // Поиск максимального элемента
            if (maxElement != -1) {
                cout << "Максимальный элемент очереди: " << maxElement << endl; // Вывод максимального элемента
            }
            break;
        }
        case 0:
            return 0; // Завершение программы
        default:
            cout << "Некорректный выбор. Попробуйте еще раз." << endl; 
            break;
        }
    }

    return 0;
}
