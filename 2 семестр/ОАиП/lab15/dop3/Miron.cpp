#include <iostream>
#include <vector>
#include <ctime>
#include <cstdlib>

using namespace std;

// Функция для генерации случайного числа в заданном диапазоне
int generateRandomNumber(int min, int max) {
    return min + rand() % (max - min + 1);
}

// Функция для печати элементов массива
void printArray(const vector<int>& arr) {
    for (int num : arr) {
        cout << num << " ";
    }
    cout << endl;
}

// Функция сортировки методом простой вставки 
void insertionSort(vector<int>& arr) {
    int n = arr.size(); // Получаем размер массива

    // Проходим по всем элементам массива, начиная со второго
    for (int i = 1; i < n; ++i) {
        int key = arr[i]; // Запоминаем текущий элемент
        int j = i - 1; // Индекс предыдущего элемента

        // Сдвигаем элементы массива, чтобы вставить key в правильную позицию
        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j]; // Сдвигаем элемент вправо
            j = j - 1; // Уменьшаем индекс для проверки предыдущего элемента
        }
        arr[j + 1] = key; // Вставляем key в правильную позицию
    }
}

int main() {
    setlocale(LC_CTYPE, "Russian");

    srand(time(nullptr)); 

    const int SIZE = 10; // Размер массива
    vector<int> array(SIZE); // Создаем вектор заданного размера

    // Заполняем массив случайными числами
    for (int i = 0; i < SIZE; ++i) {
        array[i] = generateRandomNumber(1, 100);
    }

    cout << "Исходный массив:" << endl;
    printArray(array); 

    // Сортируем массив методом простой вставки
    insertionSort(array);

    cout << "Массив после сортировки методом простой вставки:" << endl;
    printArray(array); 

    return 0;
}
