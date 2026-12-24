#include <iostream>    
#include <fstream>      // Подключение заголовочного файла для работы с файлами
#include <vector>       // Подключение заголовочного файла для использования векторов
#include <algorithm>    // Подключение заголовочного файла для использования алгоритмов 

using namespace std;    

// Структура узла бинарного дерева
struct Node {
    int data;           // Значение узла
    Node* left;         // Указатель на левое поддерево
    Node* right;        // Указатель на правое поддерево

    // Конструктор для создания нового узла с заданным значением
    Node(int value) : data(value), left(nullptr), right(nullptr) {}
};

// Функция для вставки нового узла в бинарное дерево
Node* insert(Node* root, int value) {
    // Если корень пустой, создаем новый узел с заданным значением
    if (root == nullptr) {
        return new Node(value);
    }

    // Если значение меньше текущего узла, рекурсивно вставляем его в левое поддерево
    if (value < root->data) {
        root->left = insert(root->left, value);
    }
    // Если значение больше текущего узла, рекурсивно вставляем его в правое поддерево
    else if (value > root->data) {
        root->right = insert(root->right, value);
    }

    return root;
}

// Функция для обхода бинарного дерева в порядке "возрастания значений" и сохранения в векторе
void inorderTraversal(Node* root, vector<int>& result) {
    // Если корень пустой, завершаем выполнение функции
    if (root == nullptr) {
        return;
    }

    // Рекурсивно вызываем функцию для левого поддерева
    inorderTraversal(root->left, result);
    // Добавляем значение текущего узла в вектор
    result.push_back(root->data);
    // Рекурсивно вызываем функцию для правого поддерева
    inorderTraversal(root->right, result);
}

// Функция для записи значений узлов бинарного дерева в файл в порядке "возрастания значений"
void writeInorderToFile(Node* root, const string& filename) {
    // Открытие файла для записи
    ofstream file(filename);
    // Проверка успешного открытия файла
    if (!file.is_open()) {
        cerr << "Не удалось открыть файл ";   // Вывод сообщения об ошибке в стандартный поток ошибок
        return;
    }

    vector<int> result;     // Создание вектора для хранения значений узлов в порядке "возрастания значений"
    // Вызов функции обхода бинарного дерева и заполнения вектора result
    inorderTraversal(root, result);

    // Запись значений узлов из вектора в файл
    for (int num : result) {
        file << num << "\n";    // Запись числа в файл с переходом на новую строку
    }

    file.close();   // Закрытие файла
}


int main() {
    Node* root = nullptr;   // Инициализация корня бинарного дерева

    // Открытие файла для чтения
    ifstream inputFile("F.txt");
    // Проверка успешного открытия файла
    if (!inputFile.is_open()) {
        cerr << "Не удалось открыть файл: ";   
        return 1;   
    }

    int num;
    // Считывание чисел из файла и вставка их в бинарное дерево
    while (inputFile >> num) {
        root = insert(root, num);   // Вызов функции вставки числа в дерево
    }

    inputFile.close();  // Закрытие файла после чтения

    // Вызов функции записи значений узлов в файл в порядке "возрастания значений"
    writeInorderToFile(root, "G.txt");

    return 0;   // Возврат нуля, указывающего на успешное завершение программы
}
