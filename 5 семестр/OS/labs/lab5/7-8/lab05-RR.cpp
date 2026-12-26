#include <iostream>
#include <queue>
#include <vector>
#include <iomanip>
#include <algorithm>

using namespace std;

void solveRR(int quantum) {
    struct Task {
        int id, arrival, burst, rem, done, wait, tat, resp;
        bool started; // Для фиксации первого запуска (время отклика)
    };

    Task t[] = {
        {1,0,80,80,0,0,0,0,false}, {2,20,45,45,0,0,0,0,false},
        {3,30,60,60,0,0,0,0,false}, {4,50,30,30,0,0,0,0,false},
        {5,70,90,90,0,0,0,0,false}, {6,100,55,55,0,0,0,0,false},
        {7,120,75,75,0,0,0,0,false}, {8,150,40,40,0,0,0,0,false},
        {9,180,65,65,0,0,0,0,false}, {10,200,85,85,0,0,0,0,false}
    };

    int n = 10, cur = 0, comp = 0, idx = 0, idleTime = 0;
    queue<int> q;
    vector<bool> inQ(n, false);

    while (comp < n) {
        // Добавляем все прибывшие процессы в очередь
        for (; idx < n && t[idx].arrival <= cur; idx++) {
            if (!inQ[idx]) { q.push(idx); inQ[idx] = true; }
        }

        if (q.empty()) {
            cur++;
            idleTime++;
            continue;
        }

        int i = q.front();
        q.pop();

        // --- СТАТИСТИКА: ВРЕМЯ ОТКЛИКА ---
        if (!t[i].started) {
            t[i].resp = cur - t[i].arrival;
            t[i].started = true;
        }

        int time = min(t[i].rem, quantum);
        t[i].rem -= time;
        cur += time;

        // Пока процесс выполнялся, могли прибыть новые процессы
        for (; idx < n && t[idx].arrival <= cur; idx++) {
            if (!inQ[idx]) { q.push(idx); inQ[idx] = true; }
        }

        if (t[i].rem > 0) {
            q.push(i); // Если не закончил, возвращаем в конец очереди
        }
        else {
            comp++;
            t[i].done = cur;
            t[i].tat = t[i].done - t[i].arrival;
            t[i].wait = t[i].tat - t[i].burst;
        }
    }

    // --- ВЫЧИСЛЕНИЕ СРЕДНИХ ЗНАЧЕНИЙ ---
    float totalWait = 0, totalTAT = 0, totalResp = 0, totalBurst = 0;
    for (int i = 0; i < n; i++) {
        totalWait += t[i].wait;
        totalTAT += t[i].tat;
        totalResp += t[i].resp;
        totalBurst += t[i].burst;
    }

    cout << "\n--------------------------------------------" << endl;
    cout << "ROUND ROBIN (Quantum: " << quantum << ")" << endl;
    cout << "--------------------------------------------" << endl;
    cout << fixed << setprecision(2);
    cout << "1. Avg Waiting Time:    " << totalWait / n << endl;   // СРЕДНЕЕ ВРЕМЯ ОЖИДАНИЯ
    cout << "2. Avg Turnaround Time: " << totalTAT / n << endl;    // СРЕДНЕЕ ВРЕМЯ ОБОРОТА
    cout << "3. Avg Execution Time:  " << totalBurst / n << endl;  // СРЕДНЕЕ ВРЕМЯ ВЫПОЛНЕНИЯ
    cout << "4. Avg Response Time:   " << totalResp / n << endl;   // СРЕДНЕЕ ВРЕМЯ ОТКЛИКА

    // ПРОПУСКНАЯ СПОСОБНОСТЬ
    float throughput = (float)n / cur;
    cout << "5. Throughput:          " << throughput << " tasks/unit time" << endl;

    // ИСПОЛЬЗОВАНИЕ ПРОЦЕССОРА
    float utilization = ((float)(cur - idleTime) / cur) * 100;
    cout << "6. CPU Utilization:     " << utilization << "%" << endl;
    cout << "Total Time: " << cur << endl;
}

int main() {
    solveRR(20);
    solveRR(40);
    solveRR(100);
    return 0;
}