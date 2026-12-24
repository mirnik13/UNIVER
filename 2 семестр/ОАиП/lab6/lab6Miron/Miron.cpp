#include <iostream> 
#include <fstream>  

using namespace std;

struct Node {
    int data;
    Node* next;
};

class LinkedList {
private:
    Node* head; // Указатель на начало списка
public:

    LinkedList() : head(nullptr) {}  // Конструктор класса, инициализирует указатель на начало списка как nullptr

    void addElement(int value) {
        Node* newNode = new Node;  // Создание нового узла
        newNode->data = value;     // Присвоение новому узлу значения
        newNode->next = head;      // Присвоение указателю на следующий узел указателя на начало списка
        head = newNode;          // Установка указателя на начало списка на новый узел
    }

    void removeElement(int value) {
        Node* current = head;  // Указатель на текущий узел
        Node* prev = nullptr;    // Указатель на предыдущий узел
        while (current != nullptr) {
            if (current->data == value) { // Если найден узел с нужным значением
                if (prev != nullptr) {
                    prev->next = current->next;  // Пропуск текущего узла при связывании
                    delete current;             // Удаление текущего узла
                }
                else {
                    head = current->next;        // Установка указателя на начало списка на следующий узел
                    delete current;             // Удаление текущего узла
                }
                return;
            }
            prev = current;  // Перемещение указателя на предыдущий узел
            current = current->next;  // Перемещение указателя на текущий узел
        }
    }

    bool findElement(int value) {
        Node* current = head; // Указатель на текущий узел
        while (current != nullptr) {
            if (current->data == value) { // Если найден узел с нужным значением
                return true;  // Возврат true
            }
            current = current->next; // Перемещение указателя на текущий узел
        }
        return false;  // Возврат false, если узел не найден
    }

    void displayList() {
        Node* current = head; // Указатель на текущий узел
        while (current != nullptr) {
            cout << current->data << " ";  // Вывод значения текущего узла
            current = current->next;     // Перемещение указателя на следующий узел
        }
        cout << endl;
    }

    void writeToFile(string fileName) {
        ofstream file(fileName);  // Открытие файла для записи
        Node* current = head; // Указатель на текущий узел
        while (current != nullptr) {
            file << current->data << " ";  // Запись значения текущего узла в файл
            current = current->next;       // Перемещение указателя на следующий узел
        }
        file.close();  // Закрытие файла
    }

    void readFromFile(string fileName) {
        ifstream file(fileName); // Открытие файла для чтения
        int value;
        while (file >> value) {
            addElement(value);  // Добавление значения из файла в список
        }
        file.close(); // Закрытие файла
    }

    void findSumOfNegativeTwoDigitElements() {
        int sum = 0;
        Node* current = head; // Указатель на текущий узел
        while (current != nullptr) {
            if (current->data < 0 && current->data > -100 && current->data < -9) { // Если значение узла отрицательное и двузначное
                sum += current->data;  // Увеличение суммы
            }
            current = current->next;  // Перемещение указателя на следующий узел
        }
        if (sum != 0) {
            cout << "Сумма отрицательных двузначных элементов: " << sum << endl; // Вывод суммы
        }
        else {
            cout << "Отрицательных двузначных элементов нет" << endl; // Вывод сообщения о отсутствии подходящих элементов
        }
    }
};



int main() {
    LinkedList list; // Создание объекта списка
    setlocale(0, "");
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
            list.addElement(value); // Добавление элемента в список
        }
        else if (choice == 2) {
            int value;
            cout << "Введите значение: ";
            cin >> value;
            list.removeElement(value); // Удаление элемента из списка
        }
        else if (choice == 3) {
            int value;
            cout << "Введите значение для поиска: ";
            cin >> value;
            if (list.findElement(value)) { // Поиск элемента в списке
                cout << "Элемент найден" << endl;
            }
            else {
                cout << "Элемент не найден" << endl;
            }
        }
        else if (choice == 4) {
            cout << "Список: ";
            list.displayList(); // Вывод списка на экран
        }
        else if (choice == 5) {
            string fileName;
            cout << "Введите имя файла для записи: ";
            cin >> fileName;
            list.writeToFile(fileName); // Запись списка в файл
        }
        else if (choice == 6) {
            string fileName;
            cout << "Введите имя файла для считывания: ";
            cin >> fileName;
            list.readFromFile(fileName); // Считывание списка из файла
        }
        else if (choice == 7) {
            list.findSumOfNegativeTwoDigitElements(); // Поиск суммы отрицательных двузначных элементов
        }
        else if (choice == 8) {
            break; // Выход из программы
        }
    }

    return 0;
}
