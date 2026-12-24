#include <iostream>
#include <fstream>
#include <string>
using namespace std;

// Структура узла списка
struct Node {
    float data;     // Значение данных узла
    Node* next;     // Указатель на следующий узел
};

// Класс односвязного списка
class LinkedList {
private:
    Node* head;     // Указатель на начало списка

public:
    // Конструктор
    LinkedList() {
        head = nullptr;     // Инициализация указателя как nullptr при создании списка
    }

    // Деструктор
    ~LinkedList() {
        Node* current = head;
        while (current != nullptr) {
            Node* next = current->next;    // Сохранение ссылки на следующий узел
            delete current;     // Освобождение памяти текущего узла
            current = next;     // Переход к следующему узлу
        }
    }

    // Функция добавления элемента в конец списка
    void addElement(float value) {
        Node* newNode = new Node();    // Создание нового узла
        newNode->data = value;         // Присваивание значения
        newNode->next = nullptr;       // Установка указателя на следующий узел как nullptr

        // Если список пустой, новый узел становится головой списка
        if (head == nullptr) {
            head = newNode;
        }
        else {
            // Поиск последнего узла и добавление нового узла в конец списка
            Node* current = head;
            while (current->next != nullptr) {
                current = current->next;
            }
            current->next = newNode;
        }
    }

    // Функция удаления элемента из списка
    void removeElement(float value) {
        Node* current = head;
        Node* prev = nullptr;

        // Поиск узла с заданным значением
        while (current != nullptr && current->data != value) {
            prev = current;
            current = current->next;
        }

        // Удаление узла, если он найден
        if (current != nullptr) {
            if (prev == nullptr) {
                head = current->next;   // Удаление первого узла
            }
            else {
                prev->next = current->next; // Удаление узла в середине или конце списка
            }
            delete current;
        }
    }

    // Функция поиска элемента в списке
    bool findElement(float value) {
        Node* current = head;
        while (current != nullptr) {
            if (current->data == value) {
                return true;    // Возвращаем true, если элемент найден
            }
            current = current->next;
        }
        return false;   // Возвращаем false, если элемент не найден
    }

    // Функция вывода элементов списка на экран
    void printList() {
        Node* current = head;
        while (current != nullptr) {
            cout << current->data << " ";  // Вывод значения текущего узла
            current = current->next;    // Переход к следующему узлу
        }
        cout << endl;   // Вывод символа новой строки
    }

    // Функция записи элементов списка в файл
    void writeToFile(const string& filename) {
        ofstream file(filename);    // Поток для записи в файл
        if (file.is_open()) {
            Node* current = head;
            while (current != nullptr) {
                file << current->data << " ";  // Запись значения текущего узла в файл
                current = current->next;    // Переход к следующему узлу
            }
            file.close();   // Закрытие файла
        }
        else {
            cout << "Файл не подлежит к открытию" << endl;   // Вывод сообщения об ошибке при открытии файла
        }
    }

    // Функция чтения элементов списка из файла
    void readFromFile(const string& filename) {
        ifstream file(filename);    // Поток для чтения из файла
        if (file.is_open()) {
            float value;
            while (file >> value) {
                addElement(value);  // Добавление считанного значения в список
            }
            file.close();   // Закрытие файла
        }
        else {
            cout << "Файл не удалось открыть" << endl;    // Вывод сообщения об ошибке при открытии файла
        }
    }

    // Функция вычисления среднего значения отрицательных элементов списка
    float averageOfNegatives() {
        int count = 0;      // Счетчик отрицательных элементов
        float sum = 0;      // Сумма отрицательных элементов
        Node* current = head;   // Указатель на текущий узел

        // Перебор всех узлов списка
        while (current != nullptr) {
            if (current->data < 0) {    // Если текущий элемент отрицателен
                sum += current->data;   // Добавление его к сумме
                count++;    // Увеличение счетчика
            }
            current = current->next;    // Переход к следующему узлу
        }

        // Возвращаем среднее значение отрицательных элементов (или 0, если их нет)
        if (count > 0) {
            return sum / count;
        }
        else {
            return 0;
        }
    }
};

// Функция main - основная точка входа в программу
int main() {
    setlocale(0, "");   // Установка кодировки консоли для корректного отображения символов
    LinkedList myList;  // Создание объекта класса LinkedList

    // Бесконечный цикл для отображения меню и выполнения операций с элементами списка
    while (true) {
        int choice;
        cout << "1. Добавить элемент" << endl;
        cout << "2. Удалить элемент" << endl;
        cout << "3. Найти элемент" << endl;
        cout << "4. Вывести список" << endl;
        cout << "5. Записать в файл" << endl;
        cout << "6. Считать из файла" << endl;
        cout << "7. Найти среднее значение отрицательных элементов" << endl;
        cout << "8. Выйти из программы" << endl;
        cin >> choice;  // Ввод пользовательского выбора

        float value;    // Переменная для хранения значения
        string filename;    // Переменная для хранения имени файла

        // Обработка пользовательского выбора
        switch (choice) {
        case 1:
            cout << "Введите значение для добавления: ";
            cin >> value;
            myList.addElement(value);    // Вызов функции добавления элемента в список
            break;
        case 2:
            cout << "Введите значение для удаления: ";
            cin >> value;
            myList.removeElement(value);    // Вызов функции удаления элемента из списка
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
            cout << "Список: " << endl;
            myList.printList(); // Вызов функции вывода списка на экран
            break;
        case 5:
            cout << "Введите имя файла для записи: " << endl;
            cin >> filename;
            myList.writeToFile(filename);   // Вызов функции записи списка в файл
            break;
        case 6:
            cout << "Введите имя файла для чтения: " << endl;
            cin >> filename;
            myList.readFromFile(filename);  // Вызов функции чтения списка из файла
            break;
        case 7:
            cout << "Среднее значение отрицательных элементов: " << myList.averageOfNegatives() << endl;    // Вызов функции вычисления среднего значения отрицательных элементов
            break;
        case 8:
            return 0;   // Выход из программы
        default:
            cout << "Некорректный ввод." << endl;
        }
    }

    return 0;
}
