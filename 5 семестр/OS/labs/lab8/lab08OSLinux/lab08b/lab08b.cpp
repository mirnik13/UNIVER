#include <stdio.h>
#include <unistd.h>
#include <sys/mman.h> // Основной заголовочный файл для управления памятью в POSIX

int main()
{
    // Определение размера страницы архитектуры через системный вызов
    // Обычно возвращает 4096 байт (4 КБ).
    long pageSize = sysconf(_SC_PAGESIZE);

    printf("Page size: %ld bytes\n\n", pageSize);

    printf("-------- 1 stage ------------\n\n");

    // ЭТАП 1: Резервирование адресного пространства (256 страниц)
    // PROT_NONE: запрет на любой доступ (чтение, запись, выполнение).
    // MAP_ANONYMOUS: память не связана с файлом (выделяется в RAM/Swap).
    // MAP_PRIVATE: изменения видны только текущему процессу.
    void* baseAddr = mmap(
        NULL,
        pageSize * 256,
        PROT_NONE,
        MAP_PRIVATE | MAP_ANONYMOUS,
        -1,
        0
    );

    if (baseAddr == MAP_FAILED)
    {
        perror("mmap failed");
        return 1;
    }

    printf("Reserved virtual memory address: %p\n\n", baseAddr);
    getchar(); // Пауза для анализа pmap (состояние: PROT_NONE, RSS=0)

    printf("\n-------- 2 stage ------------\n\n");

    // ЭТАП 2: Подготовка второй половины (128 страниц)
    void* secondHalf = (char*)baseAddr + pageSize * 128;

    // mprotect: изменение прав доступа в таблице страниц
    // Устанавливаем PROT_READ | PROT_WRITE, чтобы разрешить использование памяти.
    if (mprotect(
        secondHalf,
        pageSize * 128,
        PROT_READ | PROT_WRITE) != 0)
    {
        perror("mprotect failed");
        return 1;
    }

    printf("Physical memory committed for second half (READ | WRITE)\n\n");
    getchar(); // В pmap появятся права rw-, но физическая память (RSS) еще не выделена

    printf("\n-------- 3 stage ------------\n\n");

    // ЭТАП 3: Фактическое выделение физической памяти (Demand Paging)
    int* ptr = (int*)secondHalf;
    int count = (pageSize * 128) / sizeof(int);

    // При первой записи происходит Page Fault (отказ страницы).
    // Ядро ОС выделяет реальный физический фрейм в RAM только в этот момент.
    for (int i = 0; i < count; i++)
        ptr[i] = i;

    printf("Second half filled with integers\n\n");
    getchar(); // В pmap колонка RSS должна показать 512 КБ (128 страниц)

    printf("\n-------- 4 stage ------------\n\n");

    // ЭТАП 4: Смена атрибутов на "Только чтение"
    // Изменяем права доступа через mprotect.
    if (mprotect(
        secondHalf,
        pageSize * 128,
        PROT_READ) != 0)
    {
        perror("mprotect failed");
        return 1;
    }

    printf("Protection changed to READ ONLY\n\n");
    getchar(); // В pmap права сменятся на r--

    printf("\n-------- 5 stage ------------\n\n");

    // ЭТАП 5: Освобождение второй половины
    // munmap удаляет часть отображения из адресного пространства.
    if (munmap(secondHalf, pageSize * 128) != 0)
    {
        perror("munmap failed");
        return 1;
    }

    printf("Second half (128 pages) unmapped\n\n");
    getchar();

    printf("\n-------- 6 stage ------------\n\n");

    // ЭТАП 6: Полное освобождение оставшейся части
    if (munmap(baseAddr, pageSize * 128) != 0)
    {
        perror("munmap failed");
        return 1;
    }

    printf("First half (128 pages) unmapped\n\n");
    getchar();

    return 0;
}