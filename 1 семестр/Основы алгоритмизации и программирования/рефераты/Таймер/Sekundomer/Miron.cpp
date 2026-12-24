#define _CRT_SECURE_NO_WARNINGS // ќтключаем предупреждение о устаревании

#include <iostream>
#include <ctime>
#include <thread> // библиотека дл€ работы с потоками выполнени€
using namespace std;

void displayTimer() // функци€ displayTimer принимает количество секунд в качестве параметра
{
    setlocale(LC_ALL, "Rus");
    time_t now = time(0);

    // ѕреобразуем текущее врем€ в структуру tm
    tm timeinfo;
    localtime_s(&timeinfo, &now);

    // »звлекаем информацию о времени
    int hours = timeinfo.tm_hour;
    int minutes = timeinfo.tm_min;
    int seconds = timeinfo.tm_sec;
    for (int i = seconds; i >= 0; i--) {
        int minutes = i / 60;
        int remainingSeconds = i % 60;

        std::cout << "“екущее врем€: " << hours << ":" << minutes << ":" << seconds << std::endl;

        this_thread::sleep_for(chrono::seconds(1)); // приостанавливает выполнение программы на 1 секунду
        system("cls"); // очищает консоль (работает только в Windows)
    }
}
