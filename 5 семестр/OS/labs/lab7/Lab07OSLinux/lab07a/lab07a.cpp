// lab07a.cpp
#include <iostream>
#include <ctime>   // Заголовочный файл POSIX для работы с временем
#include <iomanip> // Для форматирования вывода (setw, setfill)

int main() {
    struct timespec ts;
    // Получение текущего системного времени (секунды и наносекунды с 1970 года)
    clock_gettime(CLOCK_REALTIME, &ts);

    struct tm lt, gt;
    // Потокобезопасная конвертация секунд в структуру компонентов (год, месяц, час...)
    localtime_r(&ts.tv_sec, &lt); // Локальное время
    gmtime_r(&ts.tv_sec, &gt);    // Время по Гринвичу (UTC)

    // Самостоятельный расчет смещения часового пояса (разница в часах)
    int offset = lt.tm_hour - gt.tm_hour;

    // Корректировка разницы, если локальное время и UTC находятся в разных сутках
    if (lt.tm_mday != gt.tm_mday) {
        if (lt.tm_mday > gt.tm_mday || (lt.tm_mday == 1 && gt.tm_mday > 25))
            offset += 24;
        else
            offset -= 24;
    }

    // Форматированный вывод согласно стандарту ISO 8601: YYYY-MM-DDThh:mm:ss±hh
    std::cout << std::setfill('0')
        << 1900 + lt.tm_year << "-"             // tm_year отсчитывается от 1900
        << std::setw(2) << lt.tm_mon + 1 << "-"  // tm_mon начинается с 0
        << std::setw(2) << lt.tm_mday << "T"
        << std::setw(2) << lt.tm_hour << ":"
        << std::setw(2) << lt.tm_min << ":"
        << std::setw(2) << lt.tm_sec
        << (offset >= 0 ? "+" : "-")             // Ручной вывод знака смещения
        << std::setw(2) << std::abs(offset) << std::endl;

    return 0;
}