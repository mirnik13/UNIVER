#include <iostream>

using namespace std;
int main() {
    setlocale(LC_ALL, "rus");

    int level;
    cout << "Выберите уровень сложности:\n 1. Легкий\n2. Средний\n 3. Сложный\n Введите номер уровня:";
    cin >> level;//предлагается выбрать уровень сложности, вводя номер уровня

    int maxNumber;//используется для хранения максимального числа в диапазоне уровней
    int attempts;//испольльзуется для хранения кол-во попыток, затраченное пользователем
    int guess;//используется для хранения догадки пользователя
    //разделение данных на уровни
    if (level == 1) {
        maxNumber = 10;
        attempts = 10;
    }
    else if (level == 2) {
        maxNumber = 50;
        attempts = 7;
    }
    else if (level == 3) {
        maxNumber = 100;
        attempts = 5;
    }
    else {
        return 0;
    }

    int hidden = rand() % (maxNumber); //загадываем число от 0 до maxNumber
    int attempts0 = attempts;

    cout << "Диапазон чисел от 0 до " << maxNumber << " У вас " << attempts << " попыток\n";
    //цикл, отвечающий за составляющие игры
    do {
        cout << "Введите вашу догадку: ";
        cin >> guess;

        attempts0--;

        if (guess < hidden) {
            cout << "Мало берёшь...Попробуй ещё раз\n";
        }
        else if (guess > hidden) {
            cout << "Много берёшь...Попробуй ещё раз\n";
        }
        else {
            cout << "Поздравляю! Вы угадали число " << hidden << " с " << attempts - attempts0 << " попыток.\n";
            break;
        }

        if (attempts0 == 0) {
            cout << "У вас закончились попытки. Загаданное число было " << hidden << ". Попробуйте еще раз.\n";
            break;
        }

        cout << "У вас осталось " << attempts0 << " попыток.\n";
    } while (true);

    return 0;
}

