#include <iostream>
#include <climits>
#include <vector>
#include <iomanip>

using namespace std;

struct Task {
    int id, arrivalTime, burstTime, remainingTime, priority;
    int whenCompleted, waitingTime, tat, responseTime;
    bool started; // Для фиксации первого запуска (Response Time)
};

int main() {
    // Инициализация задач
    Task t[] = {
        {1, 0, 80, 80, 3, 0, 0, 0, 0, false}, {2, 20, 45, 45, 5, 0, 0, 0, 0, false},
        {3, 30, 60, 60, 2, 0, 0, 0, 0, false}, {4, 50, 30, 30, 4, 0, 0, 0, 0, false},
        {5, 70, 90, 90, 1, 0, 0, 0, 0, false}, {6, 100, 55, 55, 3, 0, 0, 0, 0, false},
        {7, 120, 75, 75, 2, 0, 0, 0, 0, false}, {8, 150, 40, 40, 5, 0, 0, 0, 0, false},
        {9, 180, 65, 65, 4, 0, 0, 0, 0, false}, {10, 200, 85, 85, 1, 0, 0, 0, 0, false}
    };

    int n = 10;
    int completed = 0, curTime = 0, minRT = INT_MAX, shortest = 0;
    int idleTime = 0;
    bool check = false;

    while (completed != n) {
        minRT = INT_MAX;
        check = false;

        // Поиск процесса с минимальным оставшимся временем (Preemptive SJF / SRTF)
        for (int j = 0; j < n; j++) {
            if ((t[j].arrivalTime <= curTime) && (t[j].remainingTime < minRT) && t[j].remainingTime > 0) {
                minRT = t[j].remainingTime;
                shortest = j;
                check = true;
            }
        }

        if (!check) {
            curTime++;
            idleTime++; // Считаем время простоя процессора
            continue;
        }

        // Фиксируем время отклика при первом запуске
        if (!t[shortest].started) {
            t[shortest].responseTime = curTime - t[shortest].arrivalTime;
            t[shortest].started = true;
        }

        t[shortest].remainingTime--;

        if (t[shortest].remainingTime == 0) {
            completed++;
            t[shortest].whenCompleted = curTime + 1;
            t[shortest].tat = t[shortest].whenCompleted - t[shortest].arrivalTime;
            t[shortest].waitingTime = t[shortest].tat - t[shortest].burstTime;
        }
        curTime++;
    }


    cout << setw(5) << "ID" << setw(10) << "Arrival" << setw(10) << "Burst" << setw(10) << "Finish"
        << setw(10) << "TAT" << setw(10) << "Waiting" << setw(10) << "Response" << endl;

    float totalW = 0, totalTAT = 0, totalResp = 0, totalBurst = 0;
    for (int i = 0; i < n; i++) {
        totalW += t[i].waitingTime;
        totalTAT += t[i].tat;
        totalResp += t[i].responseTime;
        totalBurst += t[i].burstTime;

        cout << setw(5) << t[i].id << setw(10) << t[i].arrivalTime << setw(10) << t[i].burstTime
            << setw(10) << t[i].whenCompleted << setw(10) << t[i].tat << setw(10) << t[i].waitingTime
            << setw(10) << t[i].responseTime << endl;
    }

  
    cout << "\n--- [SJF/SRTF Statistics] ---" << endl;
    cout << "Average Waiting Time:    " << totalW / n << endl;
    cout << "Average Turnaround Time: " << totalTAT / n << endl;
    cout << "Average Response Time:   " << totalResp / n << endl;
    cout << "Average Execution Time:  " << totalBurst / n << " (Burst Avg)" << endl;
    cout << "Throughput:              " << fixed << setprecision(4) << (float)n / curTime << " processes/unit time" << endl;

    float cpuUtilization = ((float)(curTime - idleTime) / curTime) * 100;
    cout << "CPU Utilization:         " << cpuUtilization << "%" << endl;
    cout << "Total Simulation Time:   " << curTime << endl;

    return 0;
}