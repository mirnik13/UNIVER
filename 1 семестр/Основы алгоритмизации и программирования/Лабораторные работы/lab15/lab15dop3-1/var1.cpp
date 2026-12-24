#include <iostream>
#include <stdio.h>
#include <stdlib.h>
#include <math.h>

int main()
{
    setlocale(LC_ALL, "Russian");
    int n, count = 0, sum = 0, min = 255, minIndex;
    printf("Введите размер массива : ");
    scanf_s("%d", &n); // Вводим размер массива
    int* mass = (int*)malloc(n * sizeof(int)); // Выделяем память под массив
    printf("Введите элементы массива : ");
    for (int i = 0; i < n; i++)
    {
        scanf_s("%d", &mass[i]); // Вводим элементы массива
    }
    for (int i = 0; i < n; i++)
    {
        if (mass[i] < 0)
        {
            count++; // Увеличиваем счетчик, если элемент меньше 0
        }
        if (fabs(mass[i]) < min)
        {
            min = fabs(mass[i]); // Находим минимальное по модулю значение и его индекс
            minIndex = i;
        }
    }
    for (int i = minIndex + 1; i < n; i++)
    {
        sum = sum + fabs(mass[i]); // Суммируем модули элементов после минимального
    }
    printf("кол-во элементов < 0 : %d", count); // Выводим количество элементов меньше 0
    printf("\nСумма элементов после наименьшего : %d", sum); // Выводим сумму всех элементов после минимального
    free(mass); // Освобождаем память, выделенную для массива
}
