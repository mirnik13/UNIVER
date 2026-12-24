#include <iostream>
#include <fstream>

using namespace std;

// Структура списка
struct Node {
    int data; // Данные
    Node* next; // Указатель на следующий элемент
};

// Добавление элемента в список
void addElement(Node*& head, int value) {
    Node* newNode = new Node; // создание узла
    newNode->data = value; // сохранение данных
    newNode->next = head; // подключение к голове списка
    head = newNode; // обновление головы
}

// Удаление элемента из списка
void removeElement(Node*& head, int value) {
    Node* current = head;
    Node* previous = nullptr;
    while (current != nullptr) {
        if (current->data == value) {
            if (previous == nullptr) {
                head = current->next;
            }
            else {
                previous->next = current->next;
            }
            delete current;
            return;
        }
        previous = current;
        current = current->next;
    }
}

// Поиск элемента в списке
bool searchElement(Node* head, int value) {
    Node* current = head;
    while (current != nullptr) {
        if (current->data == value) {
            return true;
        }
        current = current->next;
    }
    return false;
}

// Вывод списка в консольное окно
void printList(Node* head) {
    Node* current = head;
    while (current != nullptr) {
        cout << current->data << " ";
        current = current->next;
    }
    cout << endl;
}

// Запись списка в файл
void writeListToFile(Node* head, const string& filename) {
    ofstream file(filename);
    Node* current = head;
    while (current != nullptr) {
        file << current->data << " ";
        current = current->next;
    }
    file.close();
    cout << "Лист прочитан " << filename << endl;
}

// Считывание списка из файла
Node* readListFromFile(const string& filename) {
    ifstream file(filename);
    Node* head = nullptr;
    int value;
    while (file >> value) {
        addElement(head, value);
    }
    file.close();
    return head;
}

// Функция для нахождения суммы положительных двузначных элементов
int sumPositiveTwoDigitElements(Node* head) {
    int sum = 0;
    Node* current = head;
    while (current != nullptr) {
        if (current->data > 9 && current->data < 100) { // проверка на двузначность
            sum += current->data;
        }
        current = current->next;
    }
    return sum;
}

int main() {
    Node* list = nullptr; // инициализация пустого списка
    int choice, value;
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
            // Выход из программы
            break;
        default:
            cout << "Некорректный выбор" << endl;
        }
    } while (choice != 0);

    // Освобождение памяти
    Node* current = list;
    while (current != nullptr) {
        Node* temp = current;
        current = current->next;
        delete temp;
    }
    list = nullptr; // обнуление указателя 

    return 0;
}
