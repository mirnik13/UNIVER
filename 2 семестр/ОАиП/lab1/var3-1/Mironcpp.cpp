#include <iostream>
using namespace std;

// Функция для нахождения корня уравнения с использованием метода дихотомии
double dih(double (*func)(double), double a, double b, double e) {
    double koren;

    // Выполняем итерации до достижения заданной точности e
    while ((b - a) >= e) {
        double c = (a + b) / 2;

        if (func(c) == 0) {
            koren = c;
            break;
        }
        else if (func(c) * func(a) < 0) {
            b = c;
        }
        else {
            a = c;
        }
    }

    koren = (a + b) / 2;
    return koren;
}

// Функция для вычисления значения первого уравнения x^3 + 3*x - 1
double equation1(double x) {
    return pow(x, 3) + 3 * x - 1;
}

// Функция для вычисления значения второго уравнения exp(x) - 4
double equation2(double x) {
    return exp(x) - 4;
}

int main() {
    setlocale(LC_CTYPE, "Russian");
    double a, b, e = 0.001;
    double koren1, koren2;

    // Ввод значений a и b
    cout << "Введите исходное значение a: ";
    cin >> a;
    cout << "Введите исходное значение b: ";
    cin >> b;

    // Вычисление корня первого уравнения
    koren1 = dih(equation1, a, b, e);

    // Вычисление корня второго уравнения
    koren2 = dih(equation2, a, b, e);

    // Вывод результатов на экран
    cout << "Корень уравнения x^3 + 3*x - 1: " << koren1 << endl;
    cout << "Корень уравнения exp(x) - 4: " << koren2 << endl;

    return 0;
}
