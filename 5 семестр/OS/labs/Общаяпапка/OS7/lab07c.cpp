// lab07c.cpp
#include <iostream>
#include <sys/timerfd.h>
#include <unistd.h>
#include <stdint.h>

int main() {
    // Создаем неблокирующий таймер
    int tfd = timerfd_create(CLOCK_MONOTONIC, TFD_NONBLOCK);
    if (tfd == -1) {
        perror("timerfd_create");
        return 1;
    }

    struct itimerspec its;
    // Первый запуск через 3 сек
    its.it_value.tv_sec = 3;
    its.it_value.tv_nsec = 0;
    // Последующий интервал 3 сек
    its.it_interval.tv_sec = 3;
    its.it_interval.tv_nsec = 0;

    // Запускаем таймер
    if (timerfd_settime(tfd, 0, &its, NULL) == -1) {
        perror("timerfd_settime");
        return 1;
    }

    unsigned long long count = 0;
    int check_points = 0;

    std::cout << "Starting cycle with waiting timer..." << std::endl;

    while (check_points < 5) {
        count++; // Считаем итерации

        uint64_t expirations;
        // Пытаемся прочитать из дескриптора таймера. 
        // Если 3 секунды еще не прошли, read вернет -1 (так как включен TFD_NONBLOCK)
        if (read(tfd, &expirations, sizeof(expirations)) > 0) {
            check_points++;
            std::cout << (check_points * 3) << " sec passed. Current counter: " << count << std::endl;
        }
    }

    // Вывод итогового значения по завершении 15 секунд
    std::cout << "---------------------------------------" << std::endl;
    std::cout << "Final counter value after 15 seconds: " << count << std::endl;

    close(tfd);
    return 0;
}