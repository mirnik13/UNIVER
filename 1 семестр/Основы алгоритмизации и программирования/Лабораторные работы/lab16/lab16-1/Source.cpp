#include <iostream>
using namespace std;
//showArray() упрощает вывод массива на экран
void showArray(int** arr) {
    for (int i = 0; i < sizeof(arr); i++) {
        for (int j = 0; j < sizeof(arr[i]); j++) {
            cout << arr[i][j] << " ";
        }
        cout << endl;
    }
    cout << endl;
}
//функци€ palindrom() провер€ет €вл€етс€ ли слово палиндромом
bool palindrom(char* arr) {
    int i, k;
    k = strlen(arr);
    for (i = 0; i < k; i++) {
        if (arr[i] != arr[(k - 1) - i]) {
            return false;
        }
    }
    return true;
}
int main() {
    setlocale(LC_ALL, "Russian");
    int choice;
    cout << "¬ведите номер задани€ который хотите увидеть: "; cin >> choice;
    switch (choice) {
    case 1: {//«адание 1
        int a, n, m; cin >> n; cin >> m;
        int** array = new int* [n];
        size_t counter = 1;
        //создаем €чейки матрицы
        for (int i = 0; i < m; i++) {
            array[i] = new int[m];
        }
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < m; j++) {
                array[i][j] = rand() % (10 + 1);
            }
        }
        showArray(array);
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < m; j++) {
                a = array[i][j];
                //провер€ем есть ли в строке повтор€ющеес€ число
                for (int k = 1; k < m; k++) {
                    if ((a == array[i][j + k]) || (a == array[i][j - k])) {
                        counter++;
                    }
                }
                //если нет мен€ем его на нуль
                if (counter < 2) {
                    array[i][j] = 0;
                }
                counter = 1;
            }
        }
        showArray(array);
        break; }
    case 2: {//«адание 2
        cin.clear();
        char* input = (char*)malloc(100); char* t;
        size_t count = 0;
        scanf(" %100[0-9a-zA-Z ]", input);
        t = strtok(input, " "); //раздел€ем строку указыва€ сепаратор в виде пробела
        //пока указатель t не нулевой, значит зафиксировано слово, если палиндром делаем инкремент счетчика, в любом случае переходим к следующему слову
        while (t != NULL) {
            if (palindrom(t)) {
                count++;
            }
            t = strtok(NULL, " ");
        }
        cout << " оличество слов палиндромов - " << count;
        break;
    }
    default:
        cout << "Ќеправильный ввод.";
        break;
    }
}
