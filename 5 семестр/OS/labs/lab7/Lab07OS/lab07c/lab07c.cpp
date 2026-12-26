#include <windows.h>
#include <stdio.h>

int main() {
    // Создание ожидающего таймера (Synchronization Timer)
    HANDLE hTimer = CreateWaitableTimer(NULL, FALSE, NULL);

    if (!hTimer) {
        printf("CreateWaitableTimer failed\n");
        return 1;
    }

    LARGE_INTEGER sometime;
    // Отрицательное значение указывает на относительное время.
    // Интервал измеряется в 100-наносекундных единицах (30 000 000 * 100нс = 3 сек).
    sometime.QuadPart = -30000000;

    // Установка таймера: первое срабатывание через 3 сек, далее каждые 3000 мс
    SetWaitableTimer(hTimer, &sometime, 3000, NULL, NULL, FALSE);

    long long counter = 0;
    int seconds = 0;

    while (seconds < 15) {
        counter++; // Интенсивный подсчет итераций

        // Проверка состояния таймера без остановки цикла (тайм-аут 0 мс)
        // WAIT_OBJECT_0 означает, что таймер перешел в сигнальное состояние
        DWORD result = WaitForSingleObject(hTimer, 0);
        if (result == WAIT_OBJECT_0) {
            seconds += 3;
            printf("iterations after %d seconds: %lld\n", seconds, counter);
        }
    }

    // Итоговый вывод счетчика по завершении 15 секунд
    printf("total iterations: %lld\n", counter);

    // Закрытие дескриптора объекта ядра
    CloseHandle(hTimer);
    return 0;
}