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

// Функция сортировки методом Шелла
void shellSort(vector<int>& arr) {
    int n = arr.size(); // Получаем размер массива

    // Начинаем с большого шага, уменьшая его в два раза на каждой итерации
    for (int gap = n / 2; gap > 0; gap /= 2) {

        // Применяем сортировку вставками
        for (int i = gap; i < n; ++i) {
            int temp = arr[i]; // Запоминаем текущий элемент массива
            int j;
            // Сдвигаем элементы массива, чтобы вставить temp в правильную позицию
            for (j = i; j >= gap && arr[j - gap] > temp; j -= gap) {
                arr[j] = arr[j - gap]; // Сдвигаем элемент вправо
            }
            arr[j] = temp; // Вставляем temp в правильную позицию
        }
    }
}

int main() {
    setlocale(LC_CTYPE, "Russian");

    srand(time(nullptr)); 

    const int SIZE = 10; // Размер массива
    vector<int> array(SIZE); // Создаем вектор заданного размера

    // Заполняем массив случайными числами
    for (int i = 0; i < SIZE; ++i) {
        array[i] = generateRandomNumber(1, 1000);
    }

    cout << "Исходный массив:" << endl;
    printArray(array); 

    // Сортируем массив методом Шелла
    shellSort(array);

    cout << "Массив после сортировки методом Шелла:" << endl;
    printArray(array); 

    return 0;
}
