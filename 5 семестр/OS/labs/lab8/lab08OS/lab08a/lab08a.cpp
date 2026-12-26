#include <stdio.h>

// СЕКЦИЯ .TEXT (Code Segment)
// Код функции. Область только для чтения (ReadOnly), где лежат инструкции процессора.
int fibonacci(int num)
{
    // СТЕК (Stack)
    // Автоматические переменные. Создаются при вызове функции, удаляются при выходе.
    int someLocalInt = 15;
    int someNoValInt = 10;

    // СЕКЦИЯ .DATA (Initialized Data)
    // Статическая переменная, инициализированная значением. Хранится в образе файла.
    static int someIntStaticLocal = 20;

    // СЕКЦИЯ .BSS (Uninitialized Data)
    // Статическая переменная без значения. В файле занимает 0 байт, при запуске зануляется.
    static int someNoValStaticLocal;

    if (num == 5)
    {
        printf("someLocalInt address: %p\n", (void*)&someLocalInt);
        printf("someNoValInt address: %p\n", (void*)&someNoValInt);
        printf("someIntStaticLocal address: %p\n", (void*)&someIntStaticLocal);
        printf("someNoValStaticLocal address: %p\n", (void*)&someNoValStaticLocal);
    }

    if (num < 2)
        return 1;

    return fibonacci(num - 1) + fibonacci(num - 2);
}

// СЕКЦИЯ .DATA
// Глобальные инициализированные переменные.
char GlobalVal = 5;
static int someIntStatic = 10;

// СЕКЦИЯ .BSS
// Глобальные неинициализированные переменные.
int  GlobalNoVal;
static int someNoValStatic;

int main(int argc, char* argv[])
{
    // Адрес точки входа в функцию (из секции .text)
    printf("Function fibonacci address: %p\n", (void*)&fibonacci);

    // Адреса из секций данных (.data и .bss)
    printf("GlobalVal address: %p\n", (void*)&GlobalVal);
    printf("GlobalNoVal address: %p\n", (void*)&GlobalNoVal);
    printf("someIntStatic address: %p\n", (void*)&someIntStatic);
    printf("someNoValStatic address: %p\n", (void*)&someNoValStatic);

    // СТЕК (Stack)
    // Аргументы функции main также лежат в стеке текущего потока.
    printf("argc address: %p\n", (void*)&argc);
    printf("argv address: %p\n", (void*)&argv);

    fibonacci(5);

    getchar();
    return 0;
}