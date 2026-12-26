#include <windows.h>
#include <stdio.h>

int main()
{
    // —труктуры WinAPI дл€ хранени€ компонентов даты и времени
    SYSTEMTIME systemtime_local, systemtime_system;

    // ѕолучение локального времени и системного времени (UTC)
    GetLocalTime(&systemtime_local);
    GetSystemTime(&systemtime_system);

    // –учное вычисление смещени€ часового по€са
    int diff = systemtime_local.wHour - systemtime_system.wHour;

    //  орректировка разницы при переходе через сутки
    if (systemtime_local.wDay != systemtime_system.wDay) {
        if (systemtime_local.wDay > systemtime_system.wDay || (systemtime_local.wDay == 1 && systemtime_system.wDay > 20))
            diff += 24;
        else
            diff -= 24;
    }

    if (diff < 0)
    {
        // ¬ывод с автоматическим знаком '-' дл€ отрицательных чисел
        printf("%04d-%02d-%02dT%02d:%02d:%02d%03d\n",
            systemtime_local.wYear, systemtime_local.wMonth, systemtime_local.wDay,
            systemtime_local.wHour, systemtime_local.wMinute, systemtime_local.wSecond,
            diff);
    }
    else
    {
        // %+03d принудительно выводит знак '+' дл€ положительного смещени€
        printf("%04d-%02d-%02dT%02d:%02d:%02d%+03d\n",
            systemtime_local.wYear, systemtime_local.wMonth, systemtime_local.wDay,
            systemtime_local.wHour, systemtime_local.wMinute, systemtime_local.wSecond,
            diff);
    }

    return 0;
}