#include <windows.h>
#include <stdio.h>
#include <stdlib.h>

// Функция проверки числа на простоту
BOOL isPrime(int num) {
    if (num < 2) return FALSE;
    if (num == 2) return TRUE;
    if (num % 2 == 0) return FALSE;
    for (int i = 3; (i * i) <= num; i += 2) {
        if (num % i == 0) return FALSE;
    }
    return TRUE;
}

int main(int argc, char** argv) {
    int workTimeSeconds;

    // Получение времени работы из аргументов командной строки (передается родителем)
    if (argc < 2) {
        printf("Usage: lab07x.exe {time_seconds}\n");
        return 1;
    }
    workTimeSeconds = atoi(argv[1]);

    // Настройка высокоточного таймера Windows
    LARGE_INTEGER frequency, startTime, endTime, targetTime;
    QueryPerformanceFrequency(&frequency);
    QueryPerformanceCounter(&startTime);

    // Вычисление значения счетчика, при котором нужно завершить работу
    targetTime.QuadPart = startTime.QuadPart + (workTimeSeconds * frequency.QuadPart);

    // Выделение памяти под массив найденных простых чисел
    const long maxPrimeCount = 10000000; // Уменьшено до 10 млн для стабильности
    int* primeNumber = (int*)malloc(sizeof(int) * maxPrimeCount);
    if (primeNumber == NULL) return 1;

    int primeCounter = 0;
    int currentNumber = 0;

    // Основной цикл вычислений
    while (1) {
        LARGE_INTEGER currentTime;
        QueryPerformanceCounter(&currentTime);

        // Проверка: не вышло ли время работы
        if (currentTime.QuadPart >= targetTime.QuadPart) {
            break;
        }

        if (isPrime(currentNumber)) {
            if (primeCounter < maxPrimeCount) {
                primeNumber[primeCounter++] = currentNumber;
            }
        }
        currentNumber++;
    }

    // Фиксация времени окончания и расчет итоговой длительности
    QueryPerformanceCounter(&endTime);
    double elapsedTime = (double)(endTime.QuadPart - startTime.QuadPart) / frequency.QuadPart;

    // Вывод результатов (пронумерованный ряд)
    for (int i = 0; i < primeCounter; i++) {
        // Выводим не все числа, а с шагом, чтобы не забивать консоль
        if (i % 500 == 0 || i == primeCounter - 1)
            printf("[%d]: %d\n", i + 1, primeNumber[i]);
    }

    printf("\nProcess finished. Total primes found: %d\n", primeCounter);
    printf("Actual worked time: %.4f s\n", elapsedTime);

    free(primeNumber);
    return 0;
}