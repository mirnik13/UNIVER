#include <iostream>
#include <semaphore.h>
#include <fcntl.h>
#include <sys/wait.h>
#include <unistd.h>
#include <string.h>
#include <stdio.h>

using namespace std;

const char* SEM_NAME = "/lab06_sem";
const char* USER_NAME = "cda69a5b";

void run_process_loop(const char* label) {
    // Открываем именованный семафор
    sem_t* sem = sem_open(SEM_NAME, 0);
    if (sem == SEM_FAILED) {
        perror("sem_open");
        return;
    }

    int nameLen = strlen(USER_NAME);
    int nameIter = 0;

    for (int i = 1; i <= 90; i++) {
        if (i == 30) {
            sem_wait(sem); // P-операция (захват)
        }

        if (i >= 30 && i <= 60) {
            printf("[%s - CRIT] PID: %d, Iter: %d, Char: %c\n",
                label, getpid(), i, USER_NAME[nameIter]);
        }
        else {
            printf("[%s] PID: %d, Iter: %d, Char: %c\n",
                label, getpid(), i, USER_NAME[nameIter]);
        }

        if (i == 60) {
            sem_post(sem); // V-операция (освобождение)
        }

        nameIter = (nameIter + 1) % nameLen;
        usleep(100000);
    }
    sem_close(sem);
}

int main() {
    // Создаем семафор (начальное значение 1 - бинарный семафор)
    sem_unlink(SEM_NAME); // Удаляем, если остался от прошлого раза
    sem_t* sem = sem_open(SEM_NAME, O_CREAT, 0644, 1);

    if (sem == SEM_FAILED) {
        perror("sem_open init");
        return 1;
    }

    pid_t pidA = fork();
    if (pidA == 0) {
        run_process_loop("Child_A");
        return 0;
    }

    pid_t pidB = fork();
    if (pidB == 0) {
        run_process_loop("Child_B");
        return 0;
    }

    // Родительский процесс
    run_process_loop("Parent");

    // Ждем завершения дочерних процессов
    wait(NULL);
    wait(NULL);

    sem_close(sem);
    sem_unlink(SEM_NAME);

    return 0;
}