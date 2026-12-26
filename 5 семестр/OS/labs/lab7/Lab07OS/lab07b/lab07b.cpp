#include <windows.h>
#include <stdio.h>

int main() {
    // LARGE_INTEGER Ч 64-битное целое дл€ хранени€ тиков таймера высокого разрешени€
    LARGE_INTEGER frequency, start, current;
    long long counter = 0;
    BOOL fivePassed = FALSE, tenPassed = FALSE, fifteenPassed = FALSE;

    // ѕолучаем частоту таймера (количество тиков в секунду)
    QueryPerformanceFrequency(&frequency);
    // ‘иксируем начальный момент времени
    QueryPerformanceCounter(&start);

    while (1) {
        counter++; // ѕодсчет итераций цикла без задержек

        // ѕолучаем текущее количество тиков
        QueryPerformanceCounter(&current);

        // ¬ычисл€ем прошедшее врем€ в секундах (разница тиков / частоту)
        double elapsed = (double)(current.QuadPart - start.QuadPart) / frequency.QuadPart;

        if (!fivePassed && elapsed >= 5.0) {
            printf("iterations after 5 seconds: %lld\n", counter);
            fivePassed = TRUE;
        }

        if (!tenPassed && elapsed >= 10.0) {
            printf("iterations after 10 seconds: %lld\n", counter);
            tenPassed = TRUE;
        }

        if (!fifteenPassed && elapsed >= 15.0) {
            printf("total iterations after 15 seconds: %lld\n", counter);
            fifteenPassed = TRUE;
            break; // «авершение работы через 15 секунд
        }
    }

    return 0;
}