#include <iostream>
using namespace std;


void replace(int disk, int stolb1, int stolb2) {
    cout << "ѕереместить диск " << disk << " с " << stolb1 << " на " << stolb2 << " стержень" << endl;
}


void hanoy(int n, int stolb1, int stolb2, int temp) {
    if (n == 0) {
        return;
    }

    hanoy(n - 1, stolb1, temp, stolb2);


    replace(n, stolb1, stolb2);


    hanoy(n - 1, temp, stolb2, stolb1);
}

int main() {
    setlocale(LC_ALL, "ru");

    int N, i, k;


    do {
        cout << "¬ведите количество дисков (положительное число): ";
        cin >> N;
        if (N <= 0) {
            cout << "ќшибка: количество дисков должно быть положительным числом." << endl;
        }
    } while (N <= 0);


    do {
        cout << "¬ведите начальный стержень (i) (от 1 до 3): ";
        cin >> i;
        if (i < 1 || i > 3) {
            cout << "ќшибка: номер начального стержн€ должен быть от 1 до 3." << endl;
        }
    } while (i < 1 || i > 3);


    do {
        cout << "¬ведите конечный стержень (k) (от 1 до 3, не равный " << i << "): ";
        cin >> k;
        if (k < 1 || k > 3 || k == i) {
            cout << "ќшибка: номер конечного стержн€ должен быть от 1 до 3 и не совпадать с начальным стержнем." << endl;
        }
    } while (k < 1 || k > 3 || k == i);


    int temp = 6 - i - k;


    hanoy(N, i, k, temp);

    return 0;
}
