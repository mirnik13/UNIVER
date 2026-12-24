#include <iostream> 
#include <cstdarg> 
using namespace std;

// Функция для вычисления суммы с использованием переменного числа аргументов
int fsum(int count, ...) {
    int sum = 0;
    va_list args;
    va_start(args, count);

    int list = va_arg(args, int);

    // Цикл для обработки переменного числа аргументов
    for (int i = 1; i < count; ++i) {
        int current = va_arg(args, int);

        // Переключение между сложением и вычитанием
        if (i % 2 != 0) {
            sum += list * current;
        }
        else {
            sum -= list * current;
        }
        list = current;
    }

    va_end(args);
    return sum;
}

int main() {
    setlocale(LC_CTYPE, "Russian");
    // Вызов функции fsum с различными наборами аргументов
    int res1 = fsum(3, 3, 3, 3);
    int res2 = fsum(4, 1, 2, 3, 4);
    int res3 = fsum(5, 4, 2, 1, 5, 2);
    
    // Вывод результатов на экран
    cout << "1: " << fsum(4, 2, 1, 3) << endl;
    cout << "2: " << fsum(4, 7, 2, 3, 4) << endl;
    cout << "3: " << fsum(5, 4, 2, 2, 1, 2);
}
