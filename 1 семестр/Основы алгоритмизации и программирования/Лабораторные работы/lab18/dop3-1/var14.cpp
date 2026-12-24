#include <iostream>
using namespace std;
int main() {

    const int rows = 4;  // Константа, определяющая количество строк в матрице
    const int cols = 4;  // Константа, определяющая количество столбцов в матрице
    int matrix[rows][cols];  // Объявление двумерного массива для матрицы

    FILE* file = fopen("f1.txt", "rt");  // Открытие файла "f1.txt" для чтения в текстовом режиме
    FILE* out = fopen("f2.txt", "w");  // Открытие файла "f2.txt" для записи
    int k = 3;  // Инициализация переменной k

    for (int i = 0; i < rows && !feof(file) && !ferror(file); i++) {  // Цикл чтения значений из файла в матрицу
        for (int j = 0; j < cols && !feof(file) && !ferror(file); j++) {
            fscanf(file, "%d", &matrix[i][j]);  // Считывание чисел из файла и сохранение в матрице
        }
    }

    for (int i = 0; i < 4; i++) {  // Цикл записи значений из столбца k в файл
        fprintf(out, "%d%c", matrix[i][k], '\n');  // Запись чисел из столбца k в файл F2 с переходом на новую строку
    }
}
