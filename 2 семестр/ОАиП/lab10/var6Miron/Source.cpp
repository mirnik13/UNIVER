#include <iostream> 

using namespace std; 


int A(int m, int n) {
    // Базовый случай: если m равно 0, возвращаем n + 1
    if (m == 0) {
        return n + 1;
    }
    // Если m > 0 и n равно 0, вызываем A(m - 1, 1)
    else if (m > 0 && n == 0) {
        return A(m - 1, 1);
    }
    // Если m > 0 и n > 0, вызываем A(m - 1, A(m, n - 1))
    else if (m > 0 && n > 0) {
        return A(m - 1, A(m, n - 1));
    }
}

int main() {
    setlocale(LC_ALL, "RU"); 
    int m, n;
    cout << "Введите значения m и n: "; 
    cin >> m >> n; 

    // Вызываем функцию A и выводим результат
    cout << A(m, n) << endl;

    return 0; 
}
