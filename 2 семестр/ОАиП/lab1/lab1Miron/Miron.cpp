#include <iostream> 
using namespace std;

// Объявление функций
double func1(double x);
double func2(double x);
double dichotomy(double a, double b, double (*f)(double), double epsilon);

int main() {
    setlocale(LC_ALL, "russian");
    double e = 0.001;
    double a, b;

    // Ввод значений a и b
    cout << "Введите исходное значение a: ";
    cin >> a;
    cout << "Введите исходное значение b: ";
    cin >> b;

    // Вычисление корня для первого уравнения
    double koren1 = dichotomy(a, b, func1, e);
    cout << "Корень первого уравнения: " << koren1 << endl;

    // Вычисление корня для второго уравнения
    double koren2 = dichotomy(a, b, func2, e);
    cout << "Корень второго уравнения: " << koren2 << endl;
}

// Определение функции для первого уравнения
double func1(double x) {
    return 2 - x * x + x;
}

// Определение функции для второго уравнения
double func2(double x) {
    return pow(sin(x), 2) + 0.2;
}

// Реализация метода дихотомии для нахождения корня уравнения
double dichotomy(double a, double b, double (*f)(double), double epsilon) {
    double c = 0;
    while (fabs(b - a) > epsilon) {
        c = (a + b) / 2;
        if (f(c) == 0.0) {
            break;
        }
        else if (f(a) * f(c) < 0) {
            b = c;
        }
        else {
            a = c;
        }
    }
    return c;
}
