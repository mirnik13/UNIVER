// lab07b.cpp
#include <iostream>
#include <ctime>

// Функция для получения времени в секундах с высокой точностью (double)
double get_time(clockid_t clk_id) {
    struct timespec ts;
    clock_gettime(clk_id, &ts);
    // Конвертация секунд и наносекунд в единое дробное значение
    return ts.tv_sec + ts.tv_nsec * 1e-9;
}

int main() {
    // Используем unsigned long long для предотвращения переполнения счетчика
    unsigned long long count = 0;

    // CLOCK_PROCESS_CPUTIME_ID — время, затраченное процессором именно на этот процесс
    double start_cpu = get_time(CLOCK_PROCESS_CPUTIME_ID);
    // CLOCK_REALTIME — фактическое "настенное" время (реально прошедшие секунды)
    double start_real = get_time(CLOCK_REALTIME);

    bool five = false, ten = false;

    // Бесконечный цикл без задержек для максимальной загрузки CPU
    while (true) {
        count++;
        // Вычисляем прошедшее процессорное время
        double current_cpu = get_time(CLOCK_PROCESS_CPUTIME_ID) - start_cpu;

        if (current_cpu >= 5.0 && !five) {
            std::cout << "5 sec (CPU): " << count << " iterations" << std::endl;
            five = true;
        }
        if (current_cpu >= 10.0 && !ten) {
            std::cout << "10 sec (CPU): " << count << " iterations" << std::endl;
            ten = true;
        }
        // Завершение работы строго по процессорному времени (15 сек)
        if (current_cpu >= 15.0) {
            std::cout << "Total 15 sec (CPU): " << count << " iterations" << std::endl;
            break;
        }
    }

    // Замер реального времени в конце работы
    double end_real = get_time(CLOCK_REALTIME);
    std::cout << "Real time elapsed: " << end_real - start_real << " seconds" << std::endl;

    return 0;
}