#include <iostream>
using namespace std;
int main() 
{
    setlocale(LC_ALL, "Rus");
    const int maxsize = 100;
    int array[maxsize], size, maxCount = 1, currentCount = 1;//подключаем переменные
    cout << "Введите размер массива: ";//Запрашиваем у пользователя размер массива и элементы массива
    cin >> size;

    cout << "Введите элементы массива: ";
    for (int i = 0; i < size; i++) {
        cin >> array[i];
    }

    // Находим наибольшее число подряд идущих одинаковых элементов
    for (int i = 1; i < size; i++)//Используем цикл for для нахождения наибольшего числа подряд идущих одинаковых элементов.Проверяем каждый элемент массива с предыдущим элементом.Если элементы равны, увеличиваем currentCount на 1. Если элементы не равны, сбрасываем currentCount в 1. Если currentCount превышает maxCount, обновляем значение maxCount
    {
        if (array[i] == array[i - 1]) {
            currentCount++;
        }
        else {
            currentCount = 1;
        }

        if (currentCount > maxCount) {
            maxCount = currentCount;
        }
    }

    cout << "Наибольшее число подряд идущих одинаковых элементов: " << maxCount;
}