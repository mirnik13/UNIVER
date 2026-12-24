#include <iostream>
using namespace std;

// Функция для вычисления значения первого уравнения
double equation1(double x) {
    return x * x + 4 * x - 2;
}

// Функция для вычисления значения второго уравнения
double equation2(double x) {
    return sin(x) + 0.1;
}

// Метод бисекции для нахождения корня уравнения
double bisectionMethod(double (*equation)(double), double a, double b, double epsilon) {
    double c;

    // Выполняем итерации до достижения заданной точности epsilon
    while ((b - a) >= epsilon) {
        c = (a + b) / 2;

        if (equation(c) == 0.0) {
            break;
        }
        else if (equation(a) * equation(c) < 0) {
            b = c;
        }
        else {
            a = c;
        }
    }

    return c;
}

int main() {
    setlocale(LC_ALL, "Russian");
    double a, b, e = 0.001;
    double (*equationPtr)(double);

    // Ввод значений a и b
    cout << "Введите исходное значение a: ";
    cin >> a;
    cout << "Введите исходное значение b: ";
    cin >> b;

    equationPtr = equation1; // Указатель на функцию первого уравнения
    double koren1 = bisectionMethod(equationPtr, a, b, e);

    cout << "Корень первого уравнения: " << koren1 << endl;

    equationPtr = equation2; // Указатель на функцию второго уравнения
    double koren2 = bisectionMethod(equationPtr, a, b, e);

    cout << "Корень второго уравнения: " << koren2 << endl;

    return 0;
}
