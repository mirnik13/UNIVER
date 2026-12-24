#include <iostream>
using namespace std;
int main() {

    const int rows = 4; // Количество строк в матрицах
    const int cols = 4; // Количество столбцов в матрицах
    int matrixA[rows][cols]; // Матрица A
    int matrixB[rows][cols]; // Матрица B
    int matrixC[rows][cols]; // Матрица C (результат умножения A на B)
    int i, j; // Переменные для циклов

    FILE* out = fopen("fc.txt", "w"); // Открытие файла "fc.txt" для записи
    FILE* fileA = fopen("fa.txt", "rt"); // Открытие файла "fa.txt" для чтения в текстовом режиме
    FILE* fileB = fopen("fb.txt", "rt"); // Открытие файла "fb.txt" для чтения в текстовом режиме

    int ka = fgetc(fileA) - '0'; // Считывание коэффициента ka из файла A
    int kb = fgetc(fileB) - '0'; // Считывание коэффициента kb из файла B

    // Чтение значений матрицы A из файла
    for (i = 0; i < rows && !feof(fileA) && !ferror(fileA); i++) {
        for (j = 0; j < cols && !feof(fileA) && !ferror(fileA); j++) {
            fscanf(fileA, "%d", &matrixA[i][j]);
        }
    }

    // Чтение значений матрицы B из файла
    for (i = 0; i < rows && !feof(fileB) && !ferror(fileB); i++) {
        for (j = 0; j < cols && !feof(fileB) && !ferror(fileB); j++) {
            fscanf(fileB, "%d", &matrixB[i][j]);
        }
    }

    fprintf(out, "%d%c", ka, '\n'); // Запись коэффициента ka в файл C

    // Умножение матриц A и B, запись результата в матрицу C и файл C
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            matrixC[i][j] = 0;
            for (int k = 0; k < cols; k++) {
                matrixC[i][j] += matrixA[i][k] * matrixB[k][j];
            }
            fprintf(out, "%d%c", matrixC[i][j], ' '); // Запись значений матрицы C в файл C
        }
        fprintf(out, "%c", '\n'); // Переход на новую строку в файле C
    }

    fclose(fileA); // Закрытие файла A
    fclose(fileB); // Закрытие файла B
    fclose(out); // Закрытие файла C
}
