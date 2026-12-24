#include <iostream>
using namespace std;
int main() {
    setlocale(LC_ALL, "Rus");
    const int maxsize = 100; //Определяем константу maxsize, которая задает максимальный размер массива
    int array[maxsize], size, count = 0;;
    //Запрашиваем у пользователя размер массива и элементы массива
    cout << "Введите размер массива: ";
    cin >> size;

    cout << "Введите элементы массива: ";
    for (int i = 0; i < size; i++) {
        cin >> array[i];
    }

    // Подсчитываем количество пар соседних элементов с одинаковыми значениями
    for (int i = 1; i < size; i++) {
        if (array[i] == array[i - 1]) {
            count++;
        }
    }

    cout << "Количество пар соседних элементов с одинаковыми значениями: " << count;
}