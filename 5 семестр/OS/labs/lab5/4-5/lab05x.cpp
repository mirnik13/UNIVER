#ifndef _GNU_SOURCE
#define _GNU_SOURCE
#endif

#include <iostream>
#include <unistd.h>
#include <sys/syscall.h>
#include <sys/resource.h>
#include <sched.h>
#include <chrono> // Библиотека для точного времени

using namespace std;
using namespace std::chrono;

int main() {
    const int totalIterations = 1000000;
    const int interval = 1000;
    const int delayMs = 200;

    pid_t pid = getpid();
    pid_t tid = syscall(SYS_gettid);

    // ЗАСЕКАЕМ ВРЕМЯ СТАРТА
    auto startTime = high_resolution_clock::now();

    for (int i = 1; i <= totalIterations; ++i) {
        if (i % interval == 0) {
            usleep(delayMs * 1000);
            // Периодический вывод (можно сократить, чтобы не спамить)
            if (i % 100000 == 0) {
                cout << "[PID: " << pid << "] Iteration: " << i << " | CPU: " << sched_getcpu() << endl;
            }
        }
    }

    // ЗАСЕКАЕМ ВРЕМЯ КОНЦА
    auto endTime = high_resolution_clock::now();

    // ВЫЧИСЛЯЕМ РАЗНИЦУ
    duration<double> elapsed = endTime - startTime;

    cout << "------------------------------------" << endl;
    cout << "Process PID " << pid << " FINISHED." << endl;
    cout << "Real Elapsed Time: " << elapsed.count() << " seconds." << endl;
    cout << "------------------------------------" << endl;

    return 0;
}