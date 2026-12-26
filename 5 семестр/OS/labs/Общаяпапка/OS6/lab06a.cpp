#include <iostream>
#include <pthread.h>
#include <unistd.h>
#include <string.h>
#include <stdio.h>

using namespace std;

pthread_mutex_t mtx;
const char* USER_NAME = "cda69a5b";

void* run_loop(void* arg) {
    const char* label = (const char*)arg;
    int nameLen = strlen(USER_NAME);
    int nameIter = 0;

    for (int i = 1; i <= 90; i++) {
        // Ёксклюзивный доступ дл€ итераций 30-60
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

        if (i == 60) {
            pthread_mutex_unlock(&mtx);
        }

        nameIter = (nameIter + 1) % nameLen;
        usleep(100000); // 100 мс (в микросекундах)
    }
    return NULL;
}

int main() {
    pthread_t threadA, threadB;
    pthread_mutex_init(&mtx, NULL);

    pthread_create(&threadA, NULL, run_loop, (void*)"A");
    pthread_create(&threadB, NULL, run_loop, (void*)"B");

    run_loop((void*)"Main");

    pthread_join(threadA, NULL);
    pthread_join(threadB, NULL);
    pthread_mutex_destroy(&mtx);

    return 0;
}