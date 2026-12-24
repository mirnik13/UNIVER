#include <iostream>     

using namespace std;    

// Структура узла бинарного дерева
struct Node {
    int key;            // Ключ узла
    Node* left;         // Указатель на левое поддерево
    Node* right;        // Указатель на правое поддерево
};

// Функция для создания нового узла с заданным ключом
Node* newNode(int item) {
    Node* temp = new Node;  // Выделение памяти под новый узел
    temp->key = item;       // Присвоение ключу значения
    temp->left = temp->right = nullptr; // Установка указателей на потомков в nullptr
    return temp;            // Возвращение указателя на новый узел
}

// Функция для вставки нового узла с заданным ключом в дерево
Node* insert(Node* node, int key) {
    if (node == nullptr) return newNode(key); // Если узел пустой, создаем новый узел с ключом
    if (key < node->key)    // Если ключ меньше ключа текущего узла
        node->left = insert(node->left, key);    // Рекурсивно вставляем новый узел в левое поддерево
    else if (key > node->key)   // Если ключ больше ключа текущего узла
        node->right = insert(node->right, key);  // Рекурсивно вставляем новый узел в правое поддерево
    return node;    // Возвращаем указатель на текущий узел
}

// Функция для подсчета количества узлов с заданным значением ключа в дереве
int countNodesWithValueK(Node* root, int k) {
    if (root == nullptr) return 0;  // Если дерево пустое, возвращаем ноль
    int count = 0;  // Инициализируем счетчик узлов с заданным значением ключа
    if (root->key == k) count++;    // Если ключ текущего узла равен заданному значению, увеличиваем счетчик
    count += countNodesWithValueK(root->left, k);   // Рекурсивно вызываем функцию для левого поддерева
    count += countNodesWithValueK(root->right, k);  // Рекурсивно вызываем функцию для правого поддерева
    return count;   // Возвращаем общее количество узлов с заданным значением ключа
}


int main() {
    Node* root = nullptr;   // Указатель на корневой узел дерева

    // Вставляем узлы с заданными ключами в дерево
    root = insert(root, 1);
    insert(root, 1);
    insert(root, 2);
    insert(root, 4);
    insert(root, 7);
    insert(root, 6);
    insert(root, 8);

    int k = 1;  // Задаем значение ключа для поиска

    // Выводим количество узлов с заданным значением ключа в дереве
    cout << k << ": " << countNodesWithValueK(root, k) << endl;

    return 0;   
}
