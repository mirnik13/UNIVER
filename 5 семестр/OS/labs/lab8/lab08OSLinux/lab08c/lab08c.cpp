#include <stdio.h>
#include <stdlib.h> // Содержит функции malloc() и free()

int main()
{
    const int BLOCK_COUNT = 10;
    const size_t BLOCK_SIZE = 512 * 1024; // 512 КиБ

    void* blocks[BLOCK_COUNT] = { 0 };

    printf("-------- 1 stage --------\n\n");

    // ЭТАП 1: Выделение памяти из кучи (Heap)
    for (int i = 0; i < BLOCK_COUNT; i++)
    {
        // malloc запрашивает у ядра ОС расширение адресного пространства.
        // Для блоков > 128 КБ glibc часто использует системный вызов mmap.
        blocks[i] = malloc(BLOCK_SIZE);
        if (blocks[i] == NULL)
        {
            printf("malloc failed at block %d\n", i);
            return 1;
        }

        printf("Allocated block %d at address %p\n", i, blocks[i]);
    }
    // На этом этапе pmap покажет новые "anon" (анонимные) области, но RSS будет мал.
    getchar();

    printf("\n-------- 2 stage --------\n\n");

    // ЭТАП 2: Инициализация данных (Demand Paging)
    for (int i = 0; i < BLOCK_COUNT; i++)
    {
        int* arr = (int*)blocks[i];
        int count = BLOCK_SIZE / sizeof(int);

        // Запись данных инициирует Page Fault.
        // Ядро выделяет реальные физические страницы ОЗУ.
        for (int j = 0; j < count; j++)
            arr[j] = j;
    }

    printf("All blocks filled with integers\n");
    // В pmap колонка RSS (физическая память) увеличится примерно на 5 МБ (10 * 512 КБ).
    getchar();

    printf("\n-------- 3 stage --------\n\n");

    // ЭТАП 3: Освобождение памяти
    for (int i = 0; i < BLOCK_COUNT; i++)
    {
        // free() помечает блоки как свободные в рамках менеджера кучи процесса.
        // В Linux память не всегда мгновенно возвращается ядру (зависит от настроек trim).
        free(blocks[i]);
        printf("Freed block %d\n", i);
    }

    getchar();

    printf("\n-------- 4 stage --------\n\n");

    // ЭТАП 4: Завершение работы
    // При выходе из main все ресурсы процесса (VMA, таблицы страниц) аннулируются ядром.
    printf("Heap destroyed\n");
    getchar();

    return 0;
}