// lab07d.cpp
#include <iostream>
#include <unistd.h>   // Системные вызовы POSIX (fork, exec)
#include <sys/wait.h> // Функции ожидания завершения процессов

void start_child(const char* seconds) {
    // fork() создает полную копию текущего процесса
    pid_t pid = fork();

    if (pid == 0) {
        // Код внутри этого блока выполняется только в дочернем процессе
        // execl заменяет текущий образ процесса программой lab07x
        // Аргументы: путь, имя (arg0), аргументы командной строки, NULL
        execl("./lab07x", "lab07x", seconds, NULL);

        // Если execl сработал, код ниже никогда не выполнится
        perror("execl failed");
        exit(1);
    }
    else if (pid < 0) {
        // Ошибка при попытке создания процесса
        perror("fork failed");
    }
    // Родительский процесс просто выходит из функции и продолжает работу
}

int main() {
    std::cout << "Parent: starting child 1 (60s)..." << std::endl;
    start_child("60");

    std::cout << "Parent: starting child 2 (120s)..." << std::endl;
    start_child("120");

    std::cout << "Parent: waiting for children..." << std::endl;

    // Цикл ожидания завершения всех дочерних процессов
    for (int i = 0; i < 2; i++) {
        int status;
        // wait() приостанавливает родителя до завершения любого одного ребенка
        wait(&status);
    }

    std::cout << "Parent: all children finished. Exiting." << std::endl;
    return 0;
}