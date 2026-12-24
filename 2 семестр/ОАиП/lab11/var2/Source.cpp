#include <iostream>    
#include <climits>      // Подключение заголовочного файла для использования предопределенных значений предельных значений типов данных

using namespace std;   

// Структура узла бинарного дерева
struct Node {
    int key;            // Ключ узла
    int val1, val2, val3;   // Дополнительные значения узла
    Node* left;         // Указатель на левое поддерево
    Node* right;        // Указатель на правое поддерево
};

// Функция для создания нового узла с заданными значениями
Node* newNode(int key, int val1, int val2, int val3) {
    Node* temp = new Node;  // Выделение памяти под новый узел
    temp->key = key;        // Присвоение значения ключа
    temp->val1 = val1;      // Присвоение значения val1
    temp->val2 = val2;      // Присвоение значения val2
    temp->val3 = val3;      // Присвоение значения val3
    temp->left = temp->right = nullptr; // Инициализация указателей на поддеревья
    return temp;            // Возврат указателя на созданный узел
}

// Функция для вставки нового узла в бинарное дерево
Node* insert(Node* node, int key, int val1, int val2, int val3) {
    // Если текущий узел пустой, создаем новый узел с заданными значениями
    if (node == nullptr)
        return newNode(key, val1, val2, val3);

    // Если значение меньше ключа текущего узла, рекурсивно вставляем его в левое поддерево
    if (key < node->key)
        node->left = insert(node->left, key, val1, val2, val3);
    // Если значение больше ключа текущего узла, рекурсивно вставляем его в правое поддерево
    else if (key > node->key)
        node->right = insert(node->right, key, val1, val2, val3);

    return node;    // Возвращаем указатель на корень поддерева
}

// Функция для подсчета количества правых листьев в бинарном дереве
int countRightLeaves(Node* node) {
    // Если текущий узел пустой, возвращаем 0
    if (node == nullptr)
        return 0;

    // Если у текущего узла есть правый потомок, и у правого потомка нет дочерних узлов,
    // увеличиваем счетчик на 1 и продолжаем обход в левом поддереве
    if (node->right != nullptr && node->right->left == nullptr && node->right->right == nullptr) {
        return 1 + countRightLeaves(node->left);
    }

    // Рекурсивно вызываем функцию для левого и правого поддеревьев и складываем результаты
    return countRightLeaves(node->left) + countRightLeaves(node->right);
}


int main() {
    setlocale(LC_ALL, "Russian");   
    Node* root = nullptr;           // Инициализация корня бинарного дерева

    // Вставка узлов с заданными значениями в бинарное дерево
    root = insert(root, 1, 2, 3, 4);
    insert(root, 15, 6, 7, 9);
    insert(root, 2, 3, 5, 8);
    insert(root, 3, 4, 5, 6);
    insert(root, 7, 13, 8, 23);
    insert(root, 2, 24, 12, 18);
    insert(root, 1, 2, 3, 4);

    // Подсчет количества правых листьев в бинарном дереве
    int count = countRightLeaves(root);
    cout << count << endl;  

    return 0;   
}
