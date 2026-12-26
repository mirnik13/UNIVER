// lab07d.cpp
#include <iostream>
#include <unistd.h>
#include <sys/wait.h>

void start_child(const char* seconds) {
    pid_t pid = fork();
    if (pid == 0) {
        // Дочерний процесс
        execl("./lab07x", "lab07x", seconds, NULL);
        // Если execl вернул управление - значит ошибка
        perror("execl failed");
        exit(1);
    }
    else if (pid < 0) {
        perror("fork failed");
    }
}

int main() {
    std::cout << "Parent: starting child 1 (60s)..." << std::endl;
    start_child("60");

    std::cout << "Parent: starting child 2 (120s)..." << std::endl;
    start_child("120");

    std::cout << "Parent: waiting for children..." << std::endl;
    for (int i = 0; i < 2; i++) {
        int status;
        wait(&status);
    }

    std::cout << "Parent: all children finished. Exiting." << std::endl;
    return 0;
}