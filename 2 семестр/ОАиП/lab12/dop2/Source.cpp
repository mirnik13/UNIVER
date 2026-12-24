#include <iostream>

using namespace std;

// Функция для проверки, является ли массив минимальной кучей
bool checkMainHeap(int arr[], int n) {
    // Проходим по элементам массива начиная с индекса 1 (так как нулевой элемент здесь не используется)
    for (int i = 1; i < n; ++i) {
        // Вычисляем индексы левого и правого потомка текущего элемента
        int leftChild = 2 * i;
        int rightChild = 2 * i + 1;

        // Если левый потомок существует и текущий элемент больше левого потомка, возвращаем false
        if (leftChild < n && arr[i] > arr[leftChild])
            return false;
        // Если правый потомок существует и текущий элемент больше правого потомка, возвращаем false
        if (rightChild < n && arr[i] > arr[rightChild])
            return false;
    }
    // Если ни одно из условий не выполнено для всех элементов, возвращаем true
    return true;
}

int main() {
    setlocale(LC_CTYPE, "Russian");

    // Исходный массив, первый элемент равен INT_MIN 
    int arr[] = { INT_MIN, 13, 2, 14, 1, 15 };
    int n = sizeof(arr) / sizeof(arr[0]); // Вычисляем размер массива

   
    cout << "Исходный массив: ";
    for (int i = 1; i < n; ++i) {
        cout << arr[i] << " ";
    }
    cout << endl;

    // Вызываем функцию для проверки, является ли массив минимальной кучей
    if (checkMainHeap(arr, n))
        cout << "Данный массив является минимальной кучей" << endl; 
    else
        cout << "Данный массив не является минимальной кучей" << endl; 

    return 0;
}
