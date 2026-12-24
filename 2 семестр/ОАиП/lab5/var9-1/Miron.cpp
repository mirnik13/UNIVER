#include <iostream>
#include <fstream>
#include <string>
using namespace std;

// Структура односвязного списка
struct Node {
    float data; // Значение элемента
    Node* next; // Указатель на след элемент
};

// Класс работы 
class LinkedList {
private:
    Node* head; // Указатель на начало

public:
    // Конструктор
    LinkedList() {
        head = nullptr; // Инициализация указателя на начало 
    }

    // Деструктор
    ~LinkedList() {
        Node* current = head;
        while (current != nullptr) {
            Node* next = current->next;
            delete current;
            current = next;
        }
    }

    void addElement(float value) {
        Node* newNode = new Node(); // Создание нового элемента
        newNode->data = value; // Присвоение ему значения

        // Если список пуст делаем новый элемент началом списка
        if (head == nullptr) {
            head = newNode;
        }
        else {
            Node* current = head;
            while (current->next != nullptr) {
                current = current->next;
            }
            current->next = newNode; // Добавляем новый элемент в конец списка
        }
    }

    // Удаление элемента по значению
    void removeElement(float value) {
        Node* current = head;
        Node* prev = nullptr;

        while (current != nullptr && current->data != value) {
            prev = current;
            current = current->next;
        }

        if (current != nullptr) {
            if (prev == nullptr) {
                head = current->next;
            }
            else {
                prev->next = current->next;
            }
            delete current;
        }
    }

    // Поиск элемента по значению
    bool findElement(float value) {
        Node* current = head;
        while (current != nullptr) {
            if (current->data == value) {
                return true;
            }
            current = current->next;
        }
        return false;
    }

    void printList() {
        Node* current = head;
        while (current != nullptr) {
            cout << current->data << " ";
            current = current->next;
        }
        cout << std::endl;
    }

    void writeToFile(const string& filename) {
        ofstream file(filename);
        if (file.is_open()) {
            Node* current = head;
            while (current != nullptr) {
                file << current->data << " ";
                current = current->next;
            }
            file.close();
        }
        else {
            cout << "Unable to open file." << endl;
        }
    }

    void readFromFile(const string& filename) {
        ifstream file(filename);
        if (file.is_open()) {
            float value;
            while (file >> value) {
                addElement(value);
            }
            file.close();
        }
        else {
            cout << "Unable to open file." << endl;
        }
    }


    float averageOfNegatives() {
        int count = 0;
        float sum = 0;
        Node* current = head;
        while (current != nullptr) {
            if (current->data < 0) {
                sum += current->data;
                count++;
            }
            current = current->next;
        }

        if (count > 0) {
            return sum / count;
        }
        else {
            return 0; // Если отрицательных элементов нет возвращаем 0
        }
    }
};

int main() {
    setlocale(0, "");
    LinkedList myList;

    while (true) {
        int choice;
        cout << "1. Добавить элемент" << std::endl;
        cout << "2. Удалить элемент" << std::endl;
        cout << "3. Найти элемент" << std::endl;
        cout << "4. Вывести список" << std::endl;
        cout << "5. Записать в файл" << std::endl;
        cout << "6. Считать из файла" << std::endl;
        cout << "7. Найти среднее значение отрицательных элементов" << std::endl;
        cout << "8. Выйти из программы" << std::endl;
        cin >> choice;

        float value;
        string filename;

        switch (choice) {
        case 1:
            cout << "Введите значение для добавления: ";
            cin >> value;
            myList.addElement(value);
            break;
        case 2:
            cout << "Введите значение для удаления: ";
            cin >> value;
            myList.removeElement(value);
            break;
        case 3:
            cout << "Введите значение для поиска: ";
            cin >> value;
            if (myList.findElement(value)) {
                cout << "Элемент найден." << endl;
            }
            else {
                cout << "Элемент не найден." << endl;
            }
            break;
        case 4:
            cout << "Список: ";
            myList.printList();
            break;
        case 5:
            cout << "Введите имя файла для записи: ";
            std::cin >> filename;
            myList.writeToFile(filename);
            break;
        case 6:
            cout << "Введите имя файла для чтения: ";
            cin >> filename;
            myList.readFromFile(filename);
            break;
        case 7:
            cout << "Среднее значение отрицательных элементов: " << myList.averageOfNegatives() << endl;
            break;
        case 8:
            return 0;
        default:
            cout << "Некорректный ввод." << endl;
        }
    }

    return 0;
}

