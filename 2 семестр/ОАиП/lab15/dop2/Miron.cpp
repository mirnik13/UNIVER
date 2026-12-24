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

// Функция сортировки методом выбора 
void selectionSort(vector<int>& arr) {
    int n = arr.size(); // Получаем размер массива

    // Проходим по всем элементам массива, кроме последнего
    for (int i = 0; i < n - 1; ++i) {
        int minIndex = i; // Предполагаем, что текущий элемент минимальный

        // Ищем минимальный элемент в оставшейся части массива
        for (int j = i + 1; j < n; ++j) {
            if (arr[j] < arr[minIndex]) {
                minIndex = j; // Обновляем индекс минимального элемента
            }
        }

        // Меняем местами текущий элемент с минимальным
        int temp = arr[i];
        arr[i] = arr[minIndex];
        arr[minIndex] = temp;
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

    // Сортируем массив методом выбора
    selectionSort(array);

    cout << "Массив после сортировки выбором:" << endl;
    printArray(array); 

    return 0;
}
