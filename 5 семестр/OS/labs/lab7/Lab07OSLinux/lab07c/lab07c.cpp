// lab07c.cpp
#include <iostream>
#include <sys/timerfd.h> // —пецифичный дл€ Linux заголовок дл€ работы с таймерами через дескрипторы
#include <unistd.h>
#include <stdint.h>

int main() {
    // timerfd_create создает объект таймера. 
    // CLOCK_MONOTONIC Ч врем€, которое нельз€ перевести назад.
    // TFD_NONBLOCK Ч критически важно: чтение из дескриптора не будет приостанавливать цикл.
    int tfd = timerfd_create(CLOCK_MONOTONIC, TFD_NONBLOCK);
    if (tfd == -1) {
        perror("timerfd_create");
        return 1;
    }

    struct itimerspec its;
    // it_value Ч через какое врем€ таймер сработает в первый раз (3 сек)
    its.it_value.tv_sec = 3;
    its.it_value.tv_nsec = 0;
    // it_interval Ч интервал последующих срабатываний (каждые 3 сек)
    its.it_interval.tv_sec = 3;
    its.it_interval.tv_nsec = 0;

    // timerfd_settime активирует таймер с заданными параметрами
    if (timerfd_settime(tfd, 0, &its, NULL) == -1) {
        perror("timerfd_settime");
        return 1;
    }

    unsigned long long count = 0;
    int check_points = 0;

    std::cout << "Starting cycle with waiting timer..." << std::endl;

    while (check_points < 5) {
        count++; // —четчик итераций работает на максимальной скорости

        uint64_t expirations;
        // read провер€ет, сработал ли таймер. 
        // Ѕлагодар€ TFD_NONBLOCK, если таймер еще не "тикнул", read мгновенно вернет -1.
        // ≈сли таймер сработал, read вернет количество истекших интервалов (обычно 1).
        if (read(tfd, &expirations, sizeof(expirations)) > 0) {
            check_points++;
            std::cout << (check_points * 3) << " sec passed. Current counter: " << count << std::endl;
        }
    }

    // ‘инальный вывод после 15 секунд (5 интервалов по 3 секунды)
    std::cout << "---------------------------------------" << std::endl;
    std::cout << "Final counter value after 15 seconds: " << count << std::endl;

    close(tfd); // «акрытие дескриптора таймера дл€ освобождени€ ресурсов
    return 0;
}