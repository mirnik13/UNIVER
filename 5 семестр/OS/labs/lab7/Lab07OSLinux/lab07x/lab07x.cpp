// lab07x.cpp
#include <iostream>
#include <ctime>   // ƒл€ работы с clock_gettime
#include <vector>

// Ѕазова€ функци€ проверки числа на простоту
bool is_prime(int n) {
    if (n <= 1) return false;
    for (int i = 2; i * i <= n; i++)
        if (n % i == 0) return false;
    return true;
}

int main(int argc, char* argv[]) {
    // ѕолучаем врем€ работы из аргументов командной строки (передаетс€ родителем через exec)
    // ≈сли аргумент отсутствует, по умолчанию работаем 10 секунд
    int run_seconds = (argc > 1) ? std::stoi(argv[1]) : 10;

    struct timespec start, current;
    // »спользуем CLOCK_MONOTONIC дл€ измерени€ интервалов времени.
    // Ётот таймер защищен от изменений системного времени администратором.
    clock_gettime(CLOCK_MONOTONIC, &start);

    int num = 2;
    int found = 0;

    // ÷икл вычислений до истечени€ заданного времени
    while (true) {
        if (is_prime(num)) {
            found++;
            // ¬ывод пронумерованного р€да простых чисел
            std::cout << found << ". " << num << std::endl;
        }
        num++;

        // ѕроверка текущего времени каждую итерацию
        clock_gettime(CLOCK_MONOTONIC, &current);

        // ¬ычисл€ем прошедшее врем€: разница секунд + разница наносекунд (в секундах)
        double elapsed = (current.tv_sec - start.tv_sec) +
            (current.tv_nsec - start.tv_nsec) * 1e-9;

        // ≈сли отработали положенное врем€ Ч выходим из цикла
        if (elapsed >= run_seconds) {
            std::cout << "Process finished. Work time: " << elapsed << " sec" << std::endl;
            break;
        }
    }

    return 0;
}