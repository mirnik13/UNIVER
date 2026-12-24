#include <iostream>
#include <limits>
using namespace std;

int main() {
    setlocale(LC_ALL, "rus");  // Установка локали для поддержки русского языка
    const int SIZE = 10;  // Константа для размера массива
    int arr[SIZE];  // Объявление массива

    cout << "Введите " << SIZE << " элементов массива:" << endl; 
    for (int i = 0; i < SIZE; i++) {
        cout << "Элемент " << i << ": ";
        cin >> arr[i];  // Ввод элементов массива
    }

    int minElement = numeric_limits<int>::max();  // Инициализация минимального элемента максимальным значением
    int maxElement = numeric_limits<int>::min();  // Инициализация максимального элемента минимальным значением

    for (int i = 0; i < SIZE; i++) {
        if (arr[i] < minElement) {  // Проверка на минимальный элемент
            minElement = arr[i];  // Обновление значения минимального элемента
        }

        if (arr[i] > maxElement) {  // Проверка на максимальный элемент
            maxElement = arr[i];  // Обновление значения максимального элемента
        }
    }
    int difference = maxElement - minElement;  // Вычисление разности между максимальным и минимальным элементами
    cout << "Минимальный элемент: " << minElement << endl;  // Вывод минимального элемента
    cout << "Максимальный элемент: " << maxElement << endl;  // Вывод максимального элемента
    cout << "Разность: " << difference << endl;  // Вывод разности между максимальным и минимальным элементами
}
