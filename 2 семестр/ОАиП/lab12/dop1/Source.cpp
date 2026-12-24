#include <iostream>
#include <vector>

using namespace std;

// Определение структуры узла дерева
struct structofuzel {
    int val;        // Значение узла
    structofuzel* left; // Указатель на левого потомка
    structofuzel* right;// Указатель на правого потомка
    structofuzel(int x) : val(x), left(nullptr), right(nullptr) {} // Конструктор
};

// Функция для обмена значений двух переменных
void swap(int& a, int& b) {
    int temp = a;
    a = b;
    b = temp;
}

// Функция для преобразования поддерева в кучу (heap)
void heap(structofuzel* root) {
    // Если узел пустой, завершаем выполнение функции
    if (root == nullptr)
        return;

    // Рекурсивно вызываем heap для левого и правого потомка
    heap(root->left);
    heap(root->right);

    // Находим наибольший элемент среди текущего узла и его потомков
    structofuzel* largest = root;
    if (root->left != nullptr && root->left->val > largest->val)
        largest = root->left;
    if (root->right != nullptr && root->right->val > largest->val)
        largest = root->right;

    // Если наибольший элемент находится не в корне поддерева, меняем его местами с корнем и вызываем heap для поддерева с новым корнем
    if (largest != root) {
        swap(root->val, largest->val);
        heap(largest);
    }
}

// Функция для преобразования всего дерева в кучу (heap)
void HeapItIs(structofuzel* root) {
    // Если узел пустой, завершаем выполнение функции
    if (root == nullptr)
        return;

    // Преобразуем поддерево с корнем root в кучу
    heap(root);

    // Рекурсивно вызываем HeapItIs для левого и правого потомка
    HeapItIs(root->left);
    HeapItIs(root->right);
}

// Функция для печати значений узлов дерева в порядке in-order
void printInOrder(structofuzel* root) {
    // Если узел пустой, завершаем выполнение функции
    if (root == nullptr)
        return;

    // Рекурсивно вызываем printInOrder для левого поддерева
    printInOrder(root->left);
    // Выводим значение текущего узла
    cout << root->val << " ";
    // Рекурсивно вызываем printInOrder для правого поддерева
    printInOrder(root->right);
}

int main() {
    setlocale(LC_CTYPE, "Russian");

    // Создаем дерево
    structofuzel* root = new structofuzel(5);
    root->left = new structofuzel(3);
    root->right = new structofuzel(6);
    root->left->left = new structofuzel(9);
    root->left->right = new structofuzel(8);
    root->right->left = new structofuzel(13);
    root->right->right = new structofuzel(15);


    cout << "Наше дерево: ";
    printInOrder(root);
    cout << endl;

    // Преобразуем дерево в кучу
    HeapItIs(root);


    cout << "Дерево после преобразования в кучу: ";
    printInOrder(root);
    cout << endl;

    return 0;
}
