#include <iostream>     
#include <queue>        // Подключение заголовочного файла для использования структуры данных очередь

using namespace std;    

// Структура узла бинарного дерева
struct Node {
    int key;            // Ключ узла
    string str;         // Строка, хранимая в узле
    Node* left;         // Указатель на левое поддерево
    Node* right;        // Указатель на правое поддерево
};

// Функция для печати узлов бинарного дерева по уровням
void printLevels(Node* root) {
    if (root == nullptr) return;    // Если дерево пустое, выходим из функции

    queue<Node*> nodesQueue;        // Очередь для обхода узлов по уровням

    nodesQueue.push(root);          // Добавляем корневой узел в очередь

    // Пока очередь не пуста, продолжаем обход по уровням
    while (!nodesQueue.empty()) {
        Node* currNode = nodesQueue.front();    // Получаем текущий узел из очереди
        nodesQueue.pop();                       // Удаляем текущий узел из очереди

        // Выводим информацию о текущем узле
        cout << "Ключ: " << currNode->key << ", Строка: " << currNode->str << endl;

        // Если у текущего узла есть левый потомок, добавляем его в очередь
        if (currNode->left != nullptr) {
            nodesQueue.push(currNode->left);
        }
        // Если у текущего узла есть правый потомок, добавляем его в очередь
        if (currNode->right != nullptr) {
            nodesQueue.push(currNode->right);
        }
    }
}


int main() {
    setlocale(LC_ALL, "Russian");   

    // Создание корневого узла и его потомков
    Node* root = new Node;
    root->key = 1;
    root->str = "корень";
    root->left = new Node;
    root->left->key = 2;
    root->left->str = "левый";
    root->right = new Node;
    root->right->key = 3;
    root->right->str = "правый";

    // Вызов функции для печати узлов бинарного дерева по уровням
    printLevels(root);

    // Освобождение памяти, выделенной под узлы дерева
    delete root->left;
    delete root->right;
    delete root;

    return 0;   
}
