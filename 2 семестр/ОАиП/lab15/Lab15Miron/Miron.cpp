#include <iostream>
#include <cstdlib>
#include <ctime>
#include <algorithm>
#include <chrono>

using namespace std;
using namespace chrono;

// Функция для превращения массива в кучу
void heapify(int arr[], int n, int i)
{
    int largest = i;
    int left = 2 * i + 1;
    int right = 2 * i + 2;

    // Если левый потомок больше родителя
    if (left < n && arr[left] > arr[largest])
        largest = left;

    // Если правый потомок больше самого большого элемента на данный момент
    if (right < n && arr[right] > arr[largest])
        largest = right;

    // Если самый большой элемент не корень
    if (largest != i) {
        std::swap(arr[i], arr[largest]); // Меняем местами корень и самый большой элемент
        heapify(arr, n, largest); // Рекурсивно применяем heapify к поддереву
    }
}

// Функция сортировки кучей
void heapSort(int arr[], int n)
{
    // перегруппировка массива
    for (int i = n / 2 - 1; i >= 0; i--)
        heapify(arr, n, i);

    // Извлекаем элементы из кучи по одному
    for (int i = n - 1; i > 0; i--) {
        std::swap(arr[0], arr[i]); // Перемещаем текущий корень в конец
        heapify(arr, i, 0); // Вызываем heapify на уменьшенной куче
    }
}

// Функция для слияния двух подмассивов arr[l..m] и arr[m+1..r] в один отсортированный подмассив
void merge(int arr[], const int l, const int m, const int r)
{
    const int n1 = m - l + 1;
    const int n2 = r - m;

    int* L = new int[n1];
    int* R = new int[n2];

    // Копируем данные во временные массивы
    for (int i = 0; i < n1; i++)
        L[i] = arr[l + i];
    for (int j = 0; j < n2; j++)
        R[j] = arr[m + 1 + j];


    int i = 0, j = 0;


    int k = l;
    while (i < n1 && j < n2) {
        if (L[i] <= R[j]) {
            arr[k] = L[i];
            i++;
        }
        else {
            arr[k] = R[j];
            j++;
        }
        k++;
    }

    // Копируем оставшиеся элементы 
    while (i < n1) {
        arr[k] = L[i];
        i++;
        k++;
    }

    // Копируем оставшиеся элементы 
    while (j < n2) {
        arr[k] = R[j];
        j++;
        k++;
    }

    delete[] L;
    delete[] R;
}

// Функция сортировки слиянием
void mergeSort(int arr[], int l, int r)
{
    if (l < r) {
        // Находим середину массива
        int m = l + (r - l) / 2;

        // Сортируем первую и вторую половины
        mergeSort(arr, l, m);
        mergeSort(arr, m + 1, r);

        // Сливаем отсортированные половины
        merge(arr, l, m, r);
    }
}

int main()
{
    srand(static_cast<unsigned int>(time(0))); 

    const int sizes[] = { 1000, 2000, 3000, 4000, 5000 }; 
    const int numSizes = sizeof(sizes) / sizeof(sizes[0]); // Количество размеров массивов

    // Проходим по каждому размеру массива
    for (int i = 0; i < numSizes; i++) {
        int size = sizes[i];

        int* arrA = new int[size]; // Создаем массив для хранения случайных чисел
        int* arrB = new int[size]; // Создаем массив для хранения только четных чисел

        // Заполняем массив случайными числами
        for (int j = 0; j < size; j++)
            arrA[j] = rand();

        int countB = 0; // Счетчик четных чисел
        // Выбираем из массива A только четные числа и помещаем их в массив B
        for (int j = 0; j < size; j++) {
            if (arrA[j] % 2 == 0) {
                arrB[countB] = arrA[j];
                countB++;
            }
        }

        // Запускаем сортировку кучей и измеряем время выполнения
        auto startTime = high_resolution_clock::now();
        heapSort(arrB, countB);
        auto endTime = high_resolution_clock::now();
        auto duration = duration_cast<microseconds>(endTime - startTime).count();

        cout << "Heap Sort (" << size << " elements): " << duration << " microseconds" << endl;

        // Запускаем сортировку слиянием и измеряем время выполнения
        startTime = high_resolution_clock::now();
        mergeSort(arrB, 0, countB - 1);
        endTime = high_resolution_clock::now();
        duration = duration_cast<microseconds>(endTime - startTime).count();

        cout << "Merge Sort (" << size << " elements): " << duration << " microseconds" << endl;


        delete[] arrA;
        delete[] arrB;
    }

    return 0;
}
