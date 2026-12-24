#include <iostream>
using namespace std;

int main() {
    int n, m;
    cin >> n; // Вводим количество строк
    cin >> m; // Вводим количество столбцов
    size_t counter = 0; // Инициализируем счетчик

    int** array = new int* [n]; // Выделяем память под массив указателей
    for (int i = 0; i < m; i++) {
        array[i] = new int[m]; // Выделяем память для каждой строки массива
    }

    for (int i = 0; i < n; i++) {
        for (int j = 0; j < m; j++) {
            array[i][j] = rand() % (10 - (-10) + 1) + (-10); // Заполняем массив случайными числами в заданном диапазоне
        }
    }

    for (int i = 0; i < n; i++) {
        for (int j = 0; j < m; j++) {
            cout << array[i][j] << " "; // Выводим элементы массива на экран
        }
        cout << endl;
    }
    cout << endl;

    for (int i = 0; i < n; i++) {
        for (int j = 0; j < m; j++) {
            if (array[i][j] == 0) {
                counter++; // Увеличиваем счетчик, если элемент равен 0
                break; // Прерываем цикл, чтобы не учитывать остальные элементы строки
            }
        }
    }

    if (counter == n) {
        cout << "Все строки матрицы содержат 0!" << endl; // Выводим сообщение, если все строки содержат 0
    }
    else {
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < m; j++) {
                array[i][j] < 0 ? array[i][j] = 0 : false; // Если элемент отрицательный, заменяем его на 0
            }
        }

        for (int i = 0; i < n; i++) {
            for (int j = 0; j < m; j++) {
                cout << array[i][j] << " "; // Выводим измененный массив на экран
            }
            cout << endl;
        }
    }
}
