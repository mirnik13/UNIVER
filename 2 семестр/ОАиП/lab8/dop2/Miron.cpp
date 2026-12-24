#include <iostream>
using namespace std;

struct Node
{
    double data; // Данные элемента очереди
    Node* next; // Указатель на следующий элемент
};

struct Queue
{
    int size; // Размер очереди
    Node* first; // Указатель на первый элемент
    Node* last; // Указатель на последний элемент
};

// Функция инициализации очереди
void creation(Queue* Q)
{
    Q->first = new Node; // Создание первого элемента
    Q->first->next = NULL; // Установка указателя на следующий элемент как NULL
    Q->last = Q->first; // Установка последнего элемента как первый элемент
    Q->size = 0; // Изначальный размер очереди равен 0
}

// Функция получения размера очереди
int size(Queue* Q)
{
    return Q->size;
}

// Функция проверки на пустоту очереди
bool isempty(Queue* Q)
{
    if (Q->first == Q->last) // Если первый элемент равен последнему, значит очередь пуста
        return true;
    else
        return false;
}

// Функция печати элементов очереди
void print(Queue* Q)
{
    if (isempty(Q)) // Если очередь пуста
    {
        cout << "Очередь пуста" << endl;
        return;
    }
    else
    {
        Node* temp;
        temp = Q->first->next; // Установка временного указателя на первый элемент
        for (int i = 0; i < size(Q); i++) // Перебор элементов очереди
        {
            cout << temp->data << " "; // Вывод данных элемента
            temp = temp->next; // Переход к следующему элементу
        }
    }
}

// Функция добавления элементов в очередь
void add(Queue* Q)
{
    int len;
    cout << "Введите количество добавляемых элементов в очередь: ";
    cin >> len;
    for (int i = 0; i < len; i++)
    {
        double value;
        cout << "Элемент: ";
        cin >> value;
        Q->last->next = new Node; // Создание нового элемента
        Q->last = Q->last->next; // Установка последнего элемента на новый узел
        Q->last->data = value; // Присвоение данных новому элементу
        Q->last->next = NULL; // Установка указателя на следующий элемент как NULL
        Q->size++; // Увеличение размера очереди
    }
    cout << "\n\n";
}

// Функция циклического сдвига элементов очереди
void shift(Queue* Q)
{
    if (isempty(Q)) // Если очередь пуста
    {
        cout << "Очередь пуста" << endl;
        return;
    }
    else
    {
        Node* temp;
        Node* max;
        max = temp = Q->first->next; // Инициализация указателей на первый элемент
        for (int i = 0; i < size(Q); i++) // Перебор элементов очереди
        {
            if (temp->data > max->data) // Поиск максимального элемента
                max = temp;
            temp = temp->next; // Переход к следующему элементу
        }
        temp = Q->first->next; // Возврат указателя на первый элемент
        if (max != Q->first->next) // Если максимальный элемент не является первым
        {
            for (int i = 0; i < size(Q); i++) // Перебор элементов очереди
            {
                if (temp->next->data == max->data) // Поиск элемента, следующего за максимальным
                {
                    Q->last->next = Q->first->next; // Перенос начала очереди в конец
                    Q->first->next = max; // Установка нового начала очереди
                    Q->last = temp; // Установка последнего элемента на новый узел
                    temp->next = max->next; // Установка указателя на следующий элемент
                    break;
                }
                temp = temp->next; // Переход к следующему элементу
            }
        }
    }
}

int main()
{
    setlocale(0, ""); // Установка локали для вывода на русском языке
    Queue Q; // Создание объекта очереди
    creation(&Q); // Инициализация очереди
    int choice;
    do
    {
        cout << "1.Добавление элементов" << endl;
        cout << "2. Вывод очереди" << endl;
        cout << "3. Выполнение циклического сдвига" << endl;
        cout << "4. Выйти\n\n";
        cout << "Введите номер команды: ";
        cin >> choice;
        while (cin.fail()) // Проверка на ошибку ввода
        {
            cin.clear(); // Очистка флагов ошибок ввода
            cin.ignore(32767, '\n'); // Очистка буфера ввода
            cout << "Неверный ввод!" << endl;
        }
        switch (choice)
        {
        case 1:
            add(&Q); // Добавление элементов в очередь
            break;
        case 2:
            if (isempty(&Q))
                cout << endl << "Очередь пуста\n\n";
            else {
                cout << "\nЭлементы очереди: ";
                print(&Q); // Печать элементов очереди
                cout << "\n\n";
            }
            break;
        case 3:
            shift(&Q); // Циклический сдвиг элементов очереди
        case 0:
            break;
        default:
            cout << endl << "Команда не определена\n\n";
            break;
        }
    } while (choice != 4);
    return 0;
}
