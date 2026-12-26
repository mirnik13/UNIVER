#define _GNU_SOURCE
#include <iostream>
#include <pthread.h>
#include <unistd.h>
#include <sys/syscall.h>
#include <sys/resource.h>
#include <sched.h>
#include <ctime>
#include <string>

using namespace std;

// Structure to pass parameters to each thread
struct ThreadData {
    int nice_val;
    int thread_num;
};

// Mutex to synchronize console output (prevents text overlapping)
pthread_mutex_t console_mutex = PTHREAD_MUTEX_INITIALIZER;

// Thread function (analogous to Lab-05x logic)
void* thread_function(void* arg) {
    ThreadData* data = (ThreadData*)arg;

    // Get the system TID (kernel-level thread identifier)
    pid_t tid = syscall(SYS_gettid);

    // Set the nice value (priority) for this specific thread (LWP)
    // In Linux, threads are tasks, so setpriority works with TID
    if (setpriority(PRIO_PROCESS, tid, data->nice_val) == -1) {
        pthread_mutex_lock(&console_mutex);
        perror("setpriority failed (sudo required for negative nice values)");
        pthread_mutex_unlock(&console_mutex);
    }

    const int totalIterations = 1000000;
    const int interval = 1000;
    const int delayMs = 200;

    clock_t startTime = clock();

    for (int i = 1; i <= totalIterations; ++i) {
        if (i % interval == 0) {
            usleep(delayMs * 1000); // 200ms delay

            pthread_mutex_lock(&console_mutex);
            cout << "[Thread " << data->thread_num << "] Iteration: " << i << endl;
            cout << "  TID: " << tid << " | Current Nice: " << getpriority(PRIO_PROCESS, tid) << endl;
            cout << "  Running on CPU: " << sched_getcpu() << endl;
            cout << "------------------------------------" << endl;
            pthread_mutex_unlock(&console_mutex);
        }
    }

    clock_t endTime = clock();
    double cpuTimeUsed = (double)(endTime - startTime) / CLOCKS_PER_SEC;

    pthread_mutex_lock(&console_mutex);
    cout << ">>> Thread " << data->thread_num << " FINISHED. CPU Time: " << cpuTimeUsed << "s" << endl;
    pthread_mutex_unlock(&console_mutex);

    return NULL;
}

int main(int argc, char** argv) {
    if (argc < 4) {
        cout << "Usage: ./lab05c {affinity_mask} {nice_thread1} {nice_thread2}" << endl;
        cout << "Example: sudo ./lab05c 1 19 -20" << endl;
        return 1;
    }

    // 1. Set Affinity Mask for the entire process
    // Child threads will inherit this mask
    unsigned long mask_val = stoul(argv[1]);
    cpu_set_t cpuset;
    CPU_ZERO(&cpuset);
    for (int i = 0; i < 64; i++) {
        if ((mask_val >> i) & 1) CPU_SET(i, &cpuset);
    }

    if (sched_setaffinity(0, sizeof(cpu_set_t), &cpuset) == -1) {
        perror("sched_setaffinity failed");
    }

    // Prepare data for two threads
    ThreadData d1 = { stoi(argv[2]), 1 };
    ThreadData d2 = { stoi(argv[3]), 2 };

    pthread_t t1, t2;

    cout << "Starting Lab-05c with Affinity Mask: " << mask_val << endl;

    // Create two worker threads
    if (pthread_create(&t1, NULL, thread_function, &d1) != 0) {
        perror("Failed to create thread 1");
        return 1;
    }
    if (pthread_create(&t2, NULL, thread_function, &d2) != 0) {
        perror("Failed to create thread 2");
        return 1;
    }

    // Wait for both threads to finish execution
    pthread_join(t1, NULL);
    pthread_join(t2, NULL);

    pthread_mutex_destroy(&console_mutex);
    cout << "All threads completed." << endl;

    return 0;
}