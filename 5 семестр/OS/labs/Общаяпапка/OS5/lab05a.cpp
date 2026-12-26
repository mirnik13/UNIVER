#define _GNU_SOURCE
#include <iostream>
#include <unistd.h>
#include <sys/syscall.h>
#include <sys/resource.h>
#include <sched.h>
#include <bitset>
#include <vector>
#include <string>

using namespace std;

int main() {
    // 1. Process ID (PID)
    pid_t pid = getpid();

    // 2. Thread ID (TID)
    // In Linux, syscall(SYS_gettid) returns the kernel thread ID
    pid_t tid = syscall(SYS_gettid);

    // 3. Priority Class (Nice value)
    // Nice value ranges from -20 (highest) to 19 (lowest). 0 is default.
    int niceValue = getpriority(PRIO_PROCESS, 0);

    // 4. Thread Scheduling Priority
    struct sched_param param;
    sched_getparam(0, &param);
    // For normal processes (SCHED_OTHER), this value is usually 0.
    int threadPriority = param.sched_priority;

    // 5. Process Affinity Mask
    cpu_set_t cpuset;
    CPU_ZERO(&cpuset);
    if (sched_getaffinity(0, sizeof(cpu_set_t), &cpuset) == -1) {
        perror("sched_getaffinity failed");
        return 1;
    }

    // Convert affinity mask to binary string (first 64 cores)
    string binaryMask = "";
    for (int i = 63; i >= 0; i--) {
        binaryMask += (CPU_ISSET(i, &cpuset) ? "1" : "0");
    }

    // 7. Number of processors available to the process
    int cpuCount = CPU_COUNT(&cpuset);

    // 8. ID of the processor currently running the thread
    int currentCPU = sched_getcpu();

    // Output information in English
    cout << "=== Linux Process & Thread Info (Lab_05a) ===" << endl;
    cout << "Process ID (PID):              " << pid << endl;
    cout << "Thread ID (TID):               " << tid << endl;
    cout << "Priority Class (Nice value):   " << niceValue << " (range -20 to 19)" << endl;
    cout << "Thread Priority (Sched):       " << threadPriority << endl;
    cout << "Affinity Mask (64-bit):        " << binaryMask << endl;
    cout << "Available Processors Count:    " << cpuCount << endl;
    cout << "Current Processor (CPU ID):    " << currentCPU << endl;

    return 0;
}