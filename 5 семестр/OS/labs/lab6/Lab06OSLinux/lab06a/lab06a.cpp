#include <iostream>
#include <pthread.h> // Библиотека потоков POSIX
#include <unistd.h>  // Для системных вызовов (usleep)
#include <string.h>
#include <stdio.h>

using namespace std;

pthread_mutex_t mtx; // Глобальный мьютекс для синхронизации потоков
const char* USER_NAME = "cda69a5b";

void* run_loop(void* arg) {
    const char* label = (const char*)arg;
    int nameLen = strlen(USER_NAME);
    int nameIter = 0;

    for (int i = 1; i <= 90; i++) {
        // Блокировка мьютекса на 30-й итерации (вход в критическую зону)
        if (i == 30) {
            pthread_mutex_lock(&mtx);
        }

        if (i >= 30 && i <= 60) {
            printf("[%s - CRIT] Thread ID: %lu, Iter: %d, Char: %c\n",
                label, pthread_self(), i, USER_NAME[nameIter]);
        }
        else {
            printf("[%s] Thread ID: %lu, Iter: %d, Char: %c\n",
                label, pthread_self(), i, USER_NAME[nameIter]);
        }

        // Разблокировка мьютекса на 60-й итерации (выход из зоны)
        if (i == 60) {
            pthread_mutex_unlock(&mtx);
        }

        nameIter = (nameIter + 1) % nameLen; // Циклический перебор букв
        usleep(100000); // Задержка 100 мс (100 000 микросекунд)
    }
    return NULL;
}

int main() {
    pthread_t threadA, threadB;
    pthread_mutex_init(&mtx, NULL); // Инициализация объекта мьютекса

    // Создание двух дочерних потоков A и B
    pthread_create(&threadA, NULL, run_loop, (void*)"A");
    pthread_create(&threadB, NULL, run_loop, (void*)"B");

    run_loop((void*)"Main"); // Основной поток выполняет тот же цикл

    // Ожидание завершения дочерних потоков
    pthread_join(threadA, NULL);
    pthread_join(threadB, NULL);

    pthread_mutex_destroy(&mtx); // Очистка ресурсов мьютекса

    return 0;
}