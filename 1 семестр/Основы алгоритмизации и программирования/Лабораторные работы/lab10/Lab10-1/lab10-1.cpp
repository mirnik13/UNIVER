#include <iostream>
using namespace std;
int main() 
{
    setlocale(LC_ALL, "Rus");
    const int maxsize = 100;//ќпредел€ем константу maxsize, котора€ задает максимальный размер массива
    int array[maxsize], size ,minIndex=0 ,maxIndex=0;//подключаем переменные minIndex и maxIndex значением 0, которые будут хранить индексы минимального и максимального элементов массива 

    //«апрашиваем у пользовател€ размер массива 
    cout << "¬ведите размер массива: ";
    cin >> size;
    for (int i = 0; i < size; i++) 
    {
        array[i] = rand() %100;
    }
    // Ќаходим индексы минимального и максимального элементов массива
    for (int i = 1; i < size; i++) 
    {
        if (array[i] < array[minIndex])
        {
            minIndex = i;
        }
        if (array[i] > array[maxIndex]) 
        {
            maxIndex = i;
        }
    }
    // ћен€ем местами минимальный и максимальный элементы
    int temp = array[minIndex];
    array[minIndex] = array[maxIndex];
    array[maxIndex] = temp;

    cout << "ћассив после обмена: ";
    for (int i = 0; i < size; i++) {
        cout << array[i] << " ";
    }
}