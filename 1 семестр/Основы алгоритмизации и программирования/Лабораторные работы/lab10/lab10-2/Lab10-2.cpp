#include <iostream>
using namespace std;
int main() 
{
    setlocale(LC_ALL, "Rus");
    const int maxsize = 100; //Определяем константу `maxsize`,  которая задает максимальный размер массивов
    int array1[maxsize], array2[maxsize], size;

    cout << "Введите размер массивов: "; //Запрашиваем у пользователя размер массивов и элементы каждого массива
    cin >> size;
//определяем массивы
    for (int i = 0; i < size; i++) 
    {
         array1[i]=rand() %100;
    }

    for (int i = 0; i < size; i++) 
    {
        array2[i]=rand() %100;
    }
    int minimum = array1[0];// Инициализируем переменную `minimum` значением первого элемента первого массива
    // Находим наименьший элемент первого массива, который не входит во второй массив
    for (int i = 0; i < size; i++) 
    {
        if (array1[i] < minimum && array2[i] != array1[i]) 
        {
            minimum = array1[i];
        }
    }

    cout << "Наименьший элемент первого массива, который не входит во второй массив: " << minimum;
}