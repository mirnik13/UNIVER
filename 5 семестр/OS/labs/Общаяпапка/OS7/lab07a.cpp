// lab07a.cpp
#include <iostream>
#include <ctime>
#include <iomanip>

int main() {
    struct timespec ts;
    clock_gettime(CLOCK_REALTIME, &ts);

    struct tm lt, gt;
    localtime_r(&ts.tv_sec, &lt);
    gmtime_r(&ts.tv_sec, &gt);

    // Расчет смещения часового пояса вручную
    // Учитываем разницу в часах и возможный переход суток
    int offset = lt.tm_hour - gt.tm_hour;

    // Коррекция, если локальное время перешло через полночь относительно UTC
    if (lt.tm_mday > gt.tm_mday || (lt.tm_mday == 1 && gt.tm_mday > 25)) offset += 24;
    if (lt.tm_mday < gt.tm_mday || (lt.tm_mday > 25 && gt.tm_mday == 1)) offset -= 24;

    std::cout << std::setfill('0')
        << 1900 + lt.tm_year << "-"
        << std::setw(2) << lt.tm_mon + 1 << "-"
        << std::setw(2) << lt.tm_mday << "T"
        << std::setw(2) << lt.tm_hour << ":"
        << std::setw(2) << lt.tm_min << ":"
        << std::setw(2) << lt.tm_sec
        << (offset >= 0 ? "+" : "-")
        << std::setw(2) << std::abs(offset) << std::endl;

    return 0;
}