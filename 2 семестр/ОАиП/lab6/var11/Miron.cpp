#include <iostream>
#include <fstream>
using namespace std;

// Структура узла списка
struct Node {
    char data; // Значение данных узла
    Node* next; // Указатель на следующий узел
};

// Класс реализующий связанный список
class LinkedList {
private:
    Node* head; // Указатель на начало списка

public:
    // Конструктор класса, инициализирует указатель на начало списка как nullptr
    LinkedList() {
        head = nullptr;
    }

    // Деструктор класса, освобождает выделенную память для списка
    ~LinkedList() {
        Node* current = head;
        while (current != nullptr) {
            Node* next = current->next;
            delete current;
            current = next;
        }
    }

    // Метод для добавления элемента в конец списка
    void addElement(char value) {
        Node* newNode = new Node();
        newNode->data = value;
        if (head == nullptr) {
            head = newNode;
        }
        else {
            Node* current = head;
            while (current->next != nullptr) {
                current = current->next;
            }
            current->next = newNode;
        }
    }

    // Метод для удаления элемента из списка
    void removeElement(char value) {
        Node* current = head;
        Node* prev = nullptr;

        while (current != nullptr) {
            if (current->data == value) {
                if (prev != nullptr) {
                    prev->next = current->next;
                }
                else {
                    head = current->next;
                }
                delete current;
                return;
            }
            prev = current;
            current = current->next;
        }
    }

    // Метод для поиска элемента в списке и вывода его значения и значения предыдущего элемента
    void findElement(char value) {
        Node* current = head;
        Node* prev = nullptr;

        cout << "Искомый элемент: " << value << endl;

        while (current != nullptr) {
            if (current->data == value) {
                cout << "Найденный элемент: " << current->data << endl;
                if (prev != nullptr) {
                    cout << "Предыдущий элемент: " << prev->data << endl;
                }
                else {
                    cout << "Предыдущий элемент: отсутствует, так как искомый элемент - первый в списке." << endl;
                }
                return;
            }
            prev = current;
            current = current->next;
        }

        cout << "Искомый элемент не найден в списке." << endl;
    }

    // Метод для вывода всех элементов списка
    void printList() {
        Node* current = head;
        cout << "Элементы списка: ";
        while (current != nullptr) {
            cout << current->data << " ";
            current = current->next;
        }
        cout << endl;
    }

    // Метод для записи элементов списка в файл
    void writeToFile(string filename) {
        ofstream file(filename);
        if (file.is_open()) {
            Node* current = head;
            while (current != nullptr) {
                file << current->data << " ";
                current = current->next;
            }
            file.close();
            cout << "Список успешно записан в файл " << filename << endl;
        }
        else {
            cout << "Ошибка при открытии файла для записи." << endl;
        }
    }

    // Метод для чтения элементов списка из файла
    void readFromFile(string filename) {
        ifstream file(filename);
        if (file.is_open()) {
            char value;
            while (file >> value) {
                addElement(value);
            }
            file.close();
            cout << "Список успешно считан из файла " << filename << endl;
        }
        else {
            cout << "Ошибка при открытии файла для чтения." << endl;
        }
    }
};


int main() {
    setlocale(0, "");
    LinkedList list;
    int choice;
    char value;
    string filename;

    
    do {
        cout << "1. Добавить элемент" << endl;
        cout << "2. Удалить элемент" << endl;
        cout << "3. Найти элемент" << endl;
        cout << "4. Вывести список" << endl;
        cout << "5. Записать список в файл" << endl;
        cout << "6. Считать список из файла" << endl;
        cout << "7. Выйти" << endl;
        cout << "Выберите действие: ";
        cin >> choice;

        switch (choice) {
        case 1:
            cout << "Введите символ для добавления: ";
            cin >> value;
            list.addElement(value);
            break;
        case 2:
            cout << "Введите символ для удаления: ";
            cin >> value;
            list.removeElement(value);
            break;
        case 3:
            cout << "Введите символ для поиска: ";
            cin >> value;
            list.findElement(value);
            break;
        case 4:
            list.printList();
            break;
        case 5:
            cout << "Введите имя файла: ";
            cin >> filename;
            list.writeToFile(filename);
            break;
        case 6:
            cout << "Введите имя файла: ";
            cin >> filename;
            list.readFromFile(filename);
            break;
        case 7:
            break;
        default:
            cout << "Выбрано неверное действие" << endl;
            break;
        }
    } while (choice != 7);

    return 0;
}
