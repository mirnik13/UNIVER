#include <iostream>
using namespace std;

int search(int** array, int n, int m) {
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < m; j++) {
            if (array[i][j] < 0)
                return i; // Возвращает индекс первой строки, содержащей отрицательный элемент
        }
    }
}

int main() {
    setlocale(LC_ALL, "Rus");
    int n, m;
    cout << "Введите кол-во строк: ";
    cin >> n; // Ввод количества строк
    cout << "Введите кол-во столбцов: ";
    cin >> m; // Ввод количества столбцов

    int** array = new int* [n]; // Выделение памяти под массив указателей
    for (int i = 0; i < m; i++) {
        array[i] = new int[m]; // Выделение памяти для каждой строки массива
    }

    for (int i = 0; i < n; i++) {
        for (int j = 0; j < m; j++) {
            array[i][j] = rand() % (10 + 1); // Заполнение массива случайными числами в диапазоне от 0 до 10
        }
    }

    array[rand() % ((n - 1) + 1)][rand() % ((m - 1) + 1)] = -2; // Установка случайного элемента массива равным -2

    for (int i = 0; i < n; i++) {
        for (int j = 0; j < m; j++) {
            cout << array[i][j] << " "; // Вывод исходного массива
        }
        cout << endl;
    }
    cout << endl;

    for (int j = 0; j < n; j++) {
        array[search(array, n, m)][j] /= 2; // Изменение элементов строки, содержащей отрицательный элемент, разделив их на 2
    }
    cout << "Видоизменённая матрица: ";
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < m; j++) {
            cout << array[i][j] << " "; // Вывод измененного массива
        }
        cout << endl;
    }
}
