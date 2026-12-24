#include <iostream>
#include <queue>

using namespace std;

// Структура для узла бинарного дерева
struct TreeNode {
    int val;            // Значение узла
    TreeNode* left;     // Указатель на левого потомка
    TreeNode* right;    // Указатель на правого потомка
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {} // Конструктор
};

// Функция для проверки, является ли дерево минимальной кучей
bool checkMainHeap(TreeNode* root) {
    if (root == nullptr)
        return true; // Если дерево пустое, считаем его минимальной кучей

    queue<TreeNode*> q;
    q.push(root); // Добавляем корневой узел в очередь для обхода

    while (!q.empty()) {
        TreeNode* node = q.front(); // Извлекаем узел из очереди
        q.pop();

        // Проверяем, что значение левого потомка не меньше значения текущего узла
        if (node->left != nullptr && node->left->val < node->val)
            return false;
        // Проверяем, что значение правого потомка не меньше значения текущего узла
        if (node->right != nullptr && node->right->val < node->val)
            return false;

        // Добавляем потомков в очередь для дальнейшей проверки
        if (node->left != nullptr)
            q.push(node->left);
        if (node->right != nullptr)
            q.push(node->right);
    }

    return true; // Если все условия выполнены для всех узлов, возвращаем true
}

// Функция для вывода бинарного дерева в виде уровней в консоль
void printTree(TreeNode* root) {
    if (root == nullptr)
        return;

    queue<TreeNode*> q;
    q.push(root);

    while (!q.empty()) {
        int size = q.size();
        for (int i = 0; i < size; ++i) {
            TreeNode* node = q.front();
            q.pop();
            cout << node->val << " ";
            if (node->left != nullptr)
                q.push(node->left);
            if (node->right != nullptr)
                q.push(node->right);
        }
        cout << endl;
    }
}

int main() {
    setlocale(LC_CTYPE, "Russian");

    // Создаем бинарное дерево
    TreeNode* root = new TreeNode(2);
    root->left = new TreeNode(4);
    root->right = new TreeNode(6);
    root->left->left = new TreeNode(8);
    root->left->right = new TreeNode(10);
    root->right->left = new TreeNode(12);

    // Выводим бинарное дерево в консоль
    cout << "Бинарное дерево:" << endl;
    printTree(root);

    // Проверяем, является ли дерево минимальной кучей
    if (checkMainHeap(root))
        cout << "Данное дерево является минимальной кучей" << endl;
    else
        cout << "Данное дерево не является минимальной кучей" << endl;

    return 0;
}
