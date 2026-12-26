#define _GNU_SOURCE
#include <iostream>
#include <unistd.h>
#include <sys/wait.h>
#include <sys/resource.h>
#include <chrono> // Для замеров родителя

using namespace std;
using namespace std::chrono;

struct ChildProcess {
    pid_t pid;
    time_point<high_resolution_clock> start;
};

int main(int argc, char** argv) {
    if (argc < 4) {
        cout << "Usage: ./lab05b {mask} {nice1} {nice2}" << endl;
        return 1;
    }

    long mask = stol(argv[1]);
    int nices[2] = { stoi(argv[2]), stoi(argv[3]) };
    ChildProcess children[2];

    for (int i = 0; i < 2; i++) {
        // Засекаем время перед fork
        children[i].start = high_resolution_clock::now();
        pid_t pid = fork();

        if (pid == 0) { // Ребенок
            cpu_set_t cpuset;
            CPU_ZERO(&cpuset);
            for (int c = 0; c < 64; c++) if ((mask >> c) & 1) CPU_SET(c, &cpuset);
            sched_setaffinity(0, sizeof(cpu_set_t), &cpuset);
            setpriority(PRIO_PROCESS, 0, nices[i]);

            execl("./lab05x", "lab05x", NULL);
            exit(0);
        }
        else {
            children[i].pid = pid;
        }
    }

    // Ждем завершения каждого процесса индивидуально
    for (int i = 0; i < 2; i++) {
        int status;
        pid_t finished_pid = wait(&status); // Ждем любого завершившегося
        auto endTime = high_resolution_clock::now();

        // Ищем, какой именно из наших детей завершился, чтобы посчитать его время
        for (int j = 0; j < 2; j++) {
            if (children[j].pid == finished_pid) {
                duration<double> elapsed = endTime - children[j].start;
                cout << ">> PARENT LOG: Child " << j + 1 << " (PID " << finished_pid
                    << ") finished in " << elapsed.count() << " seconds." << endl;
            }
        }
    }

    return 0;
}