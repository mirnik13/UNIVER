#include <iostream> 
#include <fstream>  

using namespace std;

// Структура для узла односвязного списка
struct Node {
    int data;     // Значение узла
    Node* next;   // Ссылка на следующий узел
};

// Класс для работы с односвязным списком
class LinkedList {
private:
    Node* head;   // Указатель на начало списка
public:
    // Конструктор инициализации списка
    LinkedList() : head(nullptr) {}

    // Метод для добавления элемента в список
    void addElement(int value) {
        Node* newNode = new Node;  // Создаем новый узел
        newNode->data = value;     // Заполняем узел значением
        newNode->next = head;      // Устанавливаем ссылку на текущее начало списка
        head = newNode;            // Устанавливаем новый узел как начало списка
    }

    // Метод для удаления элемента из списка
    void removeElement(int value) {
        Node* current = head;
        Node* prev = nullptr;
        while (current != nullptr) {
            if (current->data == value) {
                if (prev != nullptr) {
                    prev->next = current->next;  // Пропускаем текущий узел
                    delete current;              // Удаляем текущий узел
                }
                else {
                    head = current->next;        // Устанавливаем новое начало 
                    delete current;              // Удаляем текущий узел
                }
                return;
            }
            prev = current;
            current = current->next;
        }
    }

    bool findElement(int value) {
        Node* current = head;
        while (current != nullptr) {
            if (current->data == value) {
                return true;  // Элемент найден
            }
            current = current->next;
        }
        return false;  // Элемент не найден
    }

    void displayList() {
        Node* current = head;
        while (current != nullptr) {
            cout << current->data << " ";  // Выводим значение текущего узла
            current = current->next;
        }
        cout << endl;
    }

    // Запись списка в файл
    void writeToFile(string fileName) {
        ofstream file(fileName);
        Node* current = head;
        while (current != nullptr) {
            file << current->data << " ";  // Записываем значение текущего узла в файл
            current = current->next;
        }
        file.close();
    }

    void readFromFile(string fileName) {
        ifstream file(fileName);
        int value;
        while (file >> value) {
            addElement(value);  // Добавляем считанное в список
        }
        file.close();
    }

    // Нахождение суммы отрицательных двухзначных элементов
    void findSumOfNegativeTwoDigitElements() {
        int sum = 0;
        Node* current = head;
        while (current != nullptr) {
            if (current->data < 0 && current->data > -100 && current->data < -9) {
                sum += current->data;  // Добавляем значение к сумме, если оно отрицательное и двузначное
            }
            current = current->next;
        }
        if (sum != 0) {
            cout << "Сумма отрицательных двузначных элементов: " << sum << endl;
        }
        else {
            cout << "Отрицательных двузначных элементов нет" << endl;
        }
    }
};

int main() {
    setlocale(LC_ALL, "Rus");
    LinkedList list;

    while (true) {
        cout << "Меню:" << endl;
        cout << "1. Добавить элемент" << endl;
        cout << "2. Удалить элемент" << endl;
        cout << "3. Найти элемент" << endl;
        cout << "4. Вывести список" << endl;
        cout << "5. Записать список в файл" << endl;
        cout << "6. Считать список из файла" << endl;
        cout << "7. Найти сумму отрицательных двухзначных элементов" << endl;
        cout << "8. Выйти из программы" << endl;

        int choice;
        cout << "Выберите пункт меню: ";
        cin >> choice;

        if (choice == 1) {
            int value;
            cout << "Введите значение: ";
            cin >> value;
            list.addElement(value);
        }
        else if (choice == 2) {
            int value;
            cout << "Введите значение: ";
            cin >> value;
            list.removeElement(value);
        }
        else if (choice == 3) {
            int value;
            cout << "Введите значение для поиска: ";
            cin >> value;
            if (list.findElement(value)) {
                cout << "Элемент найден" << endl;
            }
            else {
                cout << "Элемент не найден" << endl;
            }
        }
        else if (choice == 4) {
            cout << "Список: ";
            list.displayList();
        }
        else if (choice == 5) {
            string fileName;
            cout << "Введите имя файла для записи: ";
            cin >> fileName;
            list.writeToFile(fileName);
        }
        else if (choice == 6) {
            string fileName;
            cout << "Введите имя файла для считывания: ";
            cin >> fileName;
            list.readFromFile(fileName);
        }
        else if (choice == 7) {
            list.findSumOfNegativeTwoDigitElements();
        }
        else if (choice == 8) {
            break;
        }
    }

    return 0;
}
