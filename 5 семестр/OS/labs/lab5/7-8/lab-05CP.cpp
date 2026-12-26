#include <iostream>
#include <algorithm>
#include <vector>
#include <queue>
#include <iomanip>

using namespace std;

struct Task {
    int id, arrivalTime, burstTime, remainingTime, priority;
    int whenCompleted, waitingTime, tat, responseTime;
    bool started; // Для фиксации первого запуска (Response Time)
};

// Компаратор для очереди с приоритетами: сначала меньшее число приоритета (1 - высший)
struct ComparePriority {
    bool operator()(const Task* a, const Task* b) {
        if (a->priority == b->priority) return a->arrivalTime > b->arrivalTime;
        return a->priority > b->priority;
    }
};

int main() {
    Task tasks[] = {
        {1, 0, 80, 80, 3, 0, 0, 0, 0, false}, {2, 20, 45, 45, 5, 0, 0, 0, 0, false},
        {3, 30, 60, 60, 2, 0, 0, 0, 0, false}, {4, 50, 30, 30, 4, 0, 0, 0, 0, false},
        {5, 70, 90, 90, 1, 0, 0, 0, 0, false}, {6, 100, 55, 55, 3, 0, 0, 0, 0, false},
        {7, 120, 75, 75, 2, 0, 0, 0, 0, false}, {8, 150, 40, 40, 5, 0, 0, 0, 0, false},
        {9, 180, 65, 65, 4, 0, 0, 0, 0, false}, {10, 200, 85, 85, 1, 0, 0, 0, 0, false}
    };

    int n = 10;
    int currentTime = 0, completed = 0, idleTime = 0;
    priority_queue<Task*, vector<Task*>, ComparePriority> readyQueue;
    Task* currentTask = nullptr;

    while (completed < n) {
        // Добавляем все прибывшие задачи в очередь
        for (int i = 0; i < n; i++) {
            if (tasks[i].arrivalTime == currentTime) {
                readyQueue.push(&tasks[i]);
            }
        }

        // Проверяем, нужно ли вытеснить текущую задачу более приоритетной
        if (!readyQueue.empty()) {
            if (currentTask == nullptr || readyQueue.top()->priority < currentTask->priority) {
                if (currentTask) {
                    readyQueue.push(currentTask);
                }
                currentTask = readyQueue.top();
                readyQueue.pop();

                // --- СТАТИСТИКА: ВРЕМЯ ОТКЛИКА ---
                if (!currentTask->started) {
                    currentTask->responseTime = currentTime - currentTask->arrivalTime;
                    currentTask->started = true;
                }
            }
        }

        if (currentTask) {
            currentTask->remainingTime--;
            if (currentTask->remainingTime == 0) {
                // --- СТАТИСТИКА: ЗАВЕРШЕНИЕ, ОБОРОТ, ОЖИДАНИЕ ---
                currentTask->whenCompleted = currentTime + 1;
                currentTask->tat = currentTask->whenCompleted - currentTask->arrivalTime;
                currentTask->waitingTime = currentTask->tat - currentTask->burstTime;
                completed++;
                currentTask = nullptr;
            }
        }
        else {
            idleTime++; // Процессор простаивает
        }
        currentTime++;
    }

    // Расчет финальных показателей
    float totalW = 0, totalTAT = 0, totalResp = 0, totalBurst = 0;
    for (int i = 0; i < n; i++) {
        totalW += tasks[i].waitingTime;
        totalTAT += tasks[i].tat;
        totalResp += tasks[i].responseTime;
        totalBurst += tasks[i].burstTime;
    }

    // ВЫВОД СТАТИСТИКИ
    cout << fixed << setprecision(2);
    cout << "[Priority Preemptive Results]\n";
    cout << "--------------------------------------------\n";
    cout << "Average Waiting Time:    " << totalW / n << endl;      // 1. ОЖИДАНИЕ
    cout << "Average Turnaround Time: " << totalTAT / n << endl;    // 2. ОБОРОТ
    cout << "Average Execution Time:  " << totalBurst / n << endl;  // 3. ВЫПОЛНЕНИЕ (Burst)
    cout << "Average Response Time:   " << totalResp / n << endl;   // 4. ОТКЛИК

    float throughput = (float)n / currentTime;
    cout << "Throughput:              " << throughput << " tasks/unit time" << endl; // 5. ПРОПУСКНАЯ СПОСОБНОСТЬ

    float utilization = ((float)(currentTime - idleTime) / currentTime) * 100;
    cout << "CPU Utilization:         " << utilization << "%" << endl; // 6. ИСПОЛЬЗОВАНИЕ ЦП
    cout << "Total Simulation Time:   " << currentTime << endl;

    return 0;
}