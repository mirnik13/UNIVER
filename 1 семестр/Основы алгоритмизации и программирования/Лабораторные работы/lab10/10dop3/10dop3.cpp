#include <iostream>
using namespace std;

int main() {
    setlocale(LC_ALL, "Rus");
    const int n=14; //  оличество дней измерений
     int measurements[n], m=1; // ћассив дл€ хранени€ результатов измерений
    cout << "¬ведите результаты ежедневных измерений количества выпавших осадков: " << endl;
    for (int i = 0; i < n; i++) 
    {
        cout << m++ <<" день\n";
        cin >> measurements[i];
    }

    int maxWeek = 0; // »ндекс недели с наибольшим количеством осадков
    int maxRainfall = 0; //  оличество осадков в неделе с наибольшим количеством осадков

    for (int i = 0; i <= n - 7; i++) {
        int weeklyRainfall = 0; //  оличество осадков в текущей неделе
        for (int j = i; j < i + 7; j++) {
            weeklyRainfall += measurements[j];
        }
        if (weeklyRainfall > maxRainfall) {
            maxRainfall = weeklyRainfall;
            maxWeek = i / 7;
        }
    }

    cout << "Ќаибольшее количество осадков выпало в неделю номер: " << maxWeek + 1 << endl;

}