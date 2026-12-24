#include <iostream>
#include <chrono>//библиотека для работы с временем и задержками
#include <thread>//библиотека для работы с потоками выполнения
using namespace std;
void displayTimer(int seconds)//функция displayTimer принимает количество секунд в качестве параметра
{
    setlocale(LC_ALL, "Rus");
    for (int i = seconds; i >= 0; i--) {
        int minutes = i / 60;
        int remainingSeconds = i % 60;

        cout << "Осталось времени: " << minutes << " минут " << remainingSeconds << " секунд" << endl;

        this_thread::sleep_for(chrono::seconds(1));//приостанавливает выполнение программы на 1 секунду
        system("cls");// очищает консоль (работает только в Windows)
    }
}

int main() {
    setlocale(LC_ALL, "Rus");
    int minutes;
    cout << "Введите количество минут для таймера: ";
    cin >> minutes;

    int seconds = minutes * 60;//количество минут преобразуется в секунды и сохраняется в переменной

    cout << "Таймер запущен на " << minutes << " минут.\n";//выводится сообщение о запуске таймера

    displayTimer(seconds);//вызывается функция displayTimer, которая отображает таймер

    cout << "Ну вот и всё!Сказочкам конец!\n";

    return 0;
}