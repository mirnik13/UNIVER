#include <iostream>
#include <semaphore.h> // Работа с семафорами POSIX
#include <fcntl.h>     // Константы для O_CREAT, O_EXCL
#include <sys/wait.h>  // Для ожидания завершения процессов (wait)
#include <unistd.h>    // Для fork, getpid и usleep
#include <string.h>
#include <stdio.h>

using namespace std;

// Имя семафора в Linux должно начинаться со слеша '/'
const char* SEM_NAME = "/lab06_sem";
const char* USER_NAME = "cda69a5b";

void run_process_loop(const char* label) {
    // Подключение к уже созданному именованному семафору
    sem_t* sem = sem_open(SEM_NAME, 0);
    if (sem == SEM_FAILED) {
        perror("sem_open");
        return;
    }

    int nameLen = strlen(USER_NAME);
    int nameIter = 0;

    for (int i = 1; i <= 90; i++) {
        // P-операция: уменьшение счетчика (вход в критическую зону)
        if (i == 30) {
            sem_wait(sem);
        }

        if (i >= 30 && i <= 60) {
            printf("[%s - CRIT] PID: %d, Iter: %d, Char: %c\n",
                label, getpid(), i, USER_NAME[nameIter]);
        }
        else {
            printf("[%s] PID: %d, Iter: %d, Char: %c\n",
                label, getpid(), i, USER_NAME[nameIter]);
        }

        // V-операция: увеличение счетчика (выход из критической зоны)
        if (i == 60) {
            sem_post(sem);
        }

        nameIter = (nameIter + 1) % nameLen;
        usleep(100000); // Пауза 100 мс
    }
    sem_close(sem); // Закрытие дескриптора семафора в процессе
}

int main() {
    // Очистка старого семафора, если он остался в системе после сбоя
    sem_unlink(SEM_NAME);

    // Создание бинарного семафора (O_CREAT) с правами 0644 и нач. значением 1
    sem_t* sem = sem_open(SEM_NAME, O_CREAT, 0644, 1);

    if (sem == SEM_FAILED) {
        perror("sem_open init");
        return 1;
    }

    // Создание дочернего процесса A
    pid_t pidA = fork();
    if (pidA == 0) {
        run_process_loop("Child_A");
        return 0;
    }

    // Создание дочернего процесса B
    pid_t pidB = fork();
    if (pidB == 0) {
        run_process_loop("Child_B");
        return 0;
    }

    run_process_loop("Parent"); // Работа родительского процесса

    // Ожидание завершения обоих детей, чтобы программа не закрылась раньше них
    wait(NULL);
    wait(NULL);

    sem_close(sem);      // Закрытие
    sem_unlink(SEM_NAME); // Удаление семафора из системы

    return 0;
}