#include <iostream>
#include <fstream>

using namespace std;

// Структура узла списка
struct Node {
    int data;   // Значение данных узла
    Node* next; // Указатель на следующий узел
};

// Функция для добавления элемента в начало списка
void addElement(Node*& head, int value) {
    Node* newNode = new Node;   // Создание нового узла
    newNode->data = value;      // Присваивание значения
    newNode->next = head;       // Новый узел указывает на текущий head
    head = newNode;             // Обновление head
}

// Функция для удаления элемента из списка
void removeElement(Node*& head, int value) {
    Node* current = head;       // Указатель на текущий элемент списка
    Node* previous = nullptr;   // Указатель на предыдущий элемент списка

    while (current != nullptr) {
        if (current->data == value) {  // Если значение найдено
            if (previous == nullptr) {
                head = current->next;   // Если удаляется первый элемент
            }
            else {
                previous->next = current->next;  // Если удаляется элемент не в начале списка
            }
            delete current; // Освобождение памяти удаляемого узла
            return;
        }
        previous = current;
        current = current->next;
    }
}

// Функция для поиска элемента в списке
bool searchElement(Node* head, int value) {
    Node* current = head;   // Указатель на текущий элемент списка
    while (current != nullptr) {
        if (current->data == value) {  // Если значение найдено
            return true;    // Возвращаем true
        }
        current = current->next;    // Переходим к следующему узлу
    }
    return false;   // Возвращаем false, если элемент не найден
}

// Функция для вывода элементов списка на экран
void printList(Node* head) {
    Node* current = head;   // Указатель на текущий элемент списка
    while (current != nullptr) {
        cout << current->data << " ";  // Выводим значение текущего узла
        current = current->next;    // Переходим к следующему узлу
    }
    cout << endl;
}

// Функция для записи элементов списка в файл
void writeListToFile(Node* head, const string& filename) {
    ofstream file(filename);    // Поток для записи в файл
    Node* current = head;       // Указатель на текущий элемент списка
    while (current != nullptr) {
        file << current->data << " ";   // Записываем значение текущего узла в файл
        current = current->next;    // Переходим к следующему узлу
    }
    file.close();   // Закрываем файл
    cout << "Список успешно записан в файл " << filename << endl;  // Выводим сообщение об успешной записи
}

// Функция для чтения элементов списка из файла
Node* readListFromFile(const string& filename) {
    ifstream file(filename);    // Поток для чтения из файла
    Node* head = nullptr;       // Указатель на начало списка
    int value;                  // Переменная для хранения считываемого значения
    while (file >> value) {
        addElement(head, value);    // Добавляем считанное значение в список
    }
    file.close();   // Закрываем файл
    return head;    // Возвращаем указатель на начало списка
}

// Функция для вычисления суммы положительных двузначных элементов списка
int sumPositiveTwoDigitElements(Node* head) {
    int sum = 0;    // Переменная для хранения суммы
    Node* current = head;   // Указатель на текущий элемент списка
    while (current != nullptr) {
        if (current->data > 9 && current->data < 100) { // Если элемент положительный и двузначный
            sum += current->data;   // Добавляем его значение к сумме
        }
        current = current->next;    // Переходим к следующему узлу
    }
    return sum; // Возвращаем сумму
}

// Основная функция программы
int main() {
   setlocale(LC_ALL, "Rus");
    Node* list = nullptr;   // Указатель на начало списка
    int choice, value;  // Переменные для выбора и значения
    do {
        cout << "1. Добавить элемент" << endl;
        cout << "2. Удалить элемент" << endl;
        cout << "3. Найти элемент" << endl;
        cout << "4. Вывести список" << endl;
        cout << "5. Записать список в файл" << endl;
        cout << "6. Считать список из файла" << endl;
        cout << "7. Найти сумму положительных двузначных элементов" << endl;
        cout << "0. Выход" << endl;
        cout << "Выберите действие: ";
        cin >> choice;

        switch (choice) {
        case 1:
            cout << "Введите значение: ";
            cin >> value;
            addElement(list, value);
            break;
        case 2:
            cout << "Введите значение для удаления: ";
            cin >> value;
            removeElement(list, value);
            break;
        case 3:
            cout << "Введите значение для поиска: ";
            cin >> value;
            if (searchElement(list, value)) {
                cout << "Элемент найден" << endl;
            }
            else {
                cout << "Элемент не найден" << endl;
            }
            break;
        case 4:
            cout << "Список: ";
            printList(list);
            break;
        case 5:
            writeListToFile(list, "list.txt");
            break;
        case 6:
            list = readListFromFile("list.txt");
            break;
        case 7:
            cout << "Сумма положительных двузначных элементов: " << sumPositiveTwoDigitElements(list) << endl;
            break;
        case 0:
            break;
        default:
            cout << "Некорректный выбор" << endl;
        }
    } while (choice != 0);

    // Освобождение памяти, занимаемой списком
    Node* current = list;
    while (current != nullptr) {
        Node* temp = current;
        current = current->next;
        delete temp;
    }
    list = nullptr;

    return 0;
}
