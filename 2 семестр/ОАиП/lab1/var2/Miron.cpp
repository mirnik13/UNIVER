#include <iostream>
#include <cstdarg>

using namespace std;

// Функция для нахождения минимального значения из переменного числа аргументов
int fmin(int count, ...)
{
    va_list args;
    int min = INT_MAX;

    va_start(args, count);

    for (int i = 0; i < count; ++i)
    {
        int num = va_arg(args, int);

        if (num < min)
        {
            min = num;
        }
    }

    va_end(args);
    return min;
}

int main() {
    setlocale(LC_ALL, "Russian");
    // Вызов функции fmin с различными наборами аргументов
    int min1 = fmin(3, 5, -2, 10);
    int min2 = fmin(5, 4, 3, 2, 1, 0);
    int min3 = fmin(2, 10, 20);

    // Вывод минимальных значений на экран
    cout << "Минимальные значения: " << min1 << ", " << min2 << ", " << min3 << endl;

    return 0;
}
