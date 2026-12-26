#include <stdio.h>

// СЕКЦИЯ .TEXT (Code Segment): Хранит исполняемые инструкции кода
int fibonacci(int num)
{
    // СТЕК (Stack): Локальные автоматические переменные. 
    // Выделяются во время выполнения при входе в функцию.
    int someLocalInt = 15;
    int someNoValInt = 10;

    // СЕКЦИЯ .DATA: Локальная статическая инициализированная переменная.
    // Хранится в образе файла, живет всё время работы программы.
    static int someIntStaticLocal = 20;

    // СЕКЦИЯ .BSS: Локальная статическая неинициализированная переменная.
    // В файле занимает 0 байт, инициализируется нулем при загрузке ОС.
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

    // Рекурсивные вызовы создают новые кадры (stack frames) в стеке
    return fibonacci(num - 1) + fibonacci(num - 2);
}

// СЕКЦИЯ .DATA: Глобальные инициализированные переменные.
// Попадают в образ исполняемого файла (секция Image в VMMap).
char GlobalVal = 5;
static int someIntStatic = 10;

// СЕКЦИЯ .BSS: Глобальные неинициализированные переменные.
// ОС зануляет их при создании процесса.
int  GlobalNoVal;
static int someNoValStatic;

int main(int argc, char* argv[])
{
    // Адрес из СЕКЦИИ .TEXT (точка входа в функцию)
    printf("Function fibonacci address: %p\n", (void*)&fibonacci);

    // Адреса из СЕКЦИЙ ДАННЫХ (.data и .bss)
    printf("GlobalVal address: %p\n", (void*)&GlobalVal);
    printf("GlobalNoVal address: %p\n", (void*)&GlobalNoVal);
    printf("someIntStatic address: %p\n", (void*)&someIntStatic);
    printf("someNoValStatic address: %p\n", (void*)&someNoValStatic);

    // СТЕК (Stack): Аргументы командной строки argc и argv 
    // передаются через стек при создании потока main.
    printf("argc address: %p\n", (void*)&argc);
    printf("argv address: %p\n", (void*)&argv);

    fibonacci(5);

    // Пауза для того, чтобы процесс не завершился и можно было изучить 
    // адресное пространство через VMMap (Windows) или pmap (Linux).
    getchar();
    return 0;
}