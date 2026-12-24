#include <iostream>
using namespace std;
int main() {

    int a[100], i, t; // Объявление массива a, переменных i и t

    FILE* fileA; // Объявление указателя на файл fileA
    FILE* fileB; // Объявление указателя на файл fileB

    fileA = fopen("fileA.txt", "rt"); // Открытие файла "fileA.txt" для чтения в текстовом режиме
    fileB = fopen("fileB.txt", "w"); // Открытие файла "fileB.txt" для записи

    for (i = 0; i < 100 && !feof(fileA);) { // Цикл чтения чисел из файла и записи их в файл B без повторений
        fscanf(fileA, "%d", &a[i]); // Считывание числа из файла и сохранение в массиве a

        for (int j = t = 0; j < i && t == 0; ++j) { // Цикл проверки наличия повторяющихся чисел
            t = (a[j] == a[i]); // Проверка на равенство чисел
        }

        if (t == 0) { // Если число не повторяется
            fprintf(fileB, "%d ", a[i++]); // Запись числа в файл B
        }
    }
    fclose(fileA); // Закрытие файла fileA
    fclose(fileB); // Закрытие файла fileB
}
