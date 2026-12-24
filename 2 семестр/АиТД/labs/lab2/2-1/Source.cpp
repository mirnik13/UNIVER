#include <iostream>
using namespace std;

int main() {
	setlocale(LC_ALL, "Russian");
	char otvet; // переменная для ответа пользователя
	int N; // переменная для ввода числа N

	cout << "Введите число N: \n";
	cin >> N;

	cout << "Загадайте число от 1 до N: \n";

	int a = 1;
	int X = N / 2, kolichestvo = 0, polov = N / 2; // переменные для угадывания числа и подсчета шагов

	while (a != 2) {
		cout << "Я думаю, это число: " << X << "\n";
		cout << "1 - Меньше \n";
		cout << "2 - Больше \n";
		cout << "3 - Угадал \n";
		cin >> otvet;

		kolichestvo = kolichestvo + 1;

		if (otvet == '1') {
			if (kolichestvo == 1) {
				X = polov - polov / 2; // угадываем число, деля половину интервала пополам
				polov = polov / 2;
			}
			else {
				X = X - polov;
			}
			if (polov == 0) {
				X = X - 1;
			}
		}

		if (otvet == '2') {
			if (kolichestvo == 1) {
				X = polov + polov / 2; // угадываем число, деля половину интервала пополам
				polov = polov / 2;
			}
			else {
				X = X + polov;
			}
			if (polov == 0) {
				X = X + 1;
			}
		}

		if (otvet == '3') {
			a = 2; // выходим из цикла, если число угадано
		}

		polov = polov / 2;
	}

	int max_shag = 0, pol = N;

	while (pol != 0) {
		pol = pol / 2;
		max_shag = max_shag + 1; // находим максимальное количество шагов бинарного поиска
	}

	cout << "Результаты: \n";
	cout << "Вы задумали число " << X << "\n";
	cout << "Максимальное количество шагов бинарного поиска = " << max_shag << "\n";

	while (N > 1) {
		cout << N << endl;
		N = N - N / 2; // выводим все числа, которые получаются при делении на 2
	}
}
