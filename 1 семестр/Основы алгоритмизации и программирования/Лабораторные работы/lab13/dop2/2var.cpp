#include <iostream>
#include <algorithm> 
using namespace std;
int main() {
	setlocale(LC_CTYPE, "Russian"); // Устанавливаем русскую локаль для корректного отображения сообщений
	string dict[] = { "Nikita", "atikiN", "Miron", "noriM" }; // Инициализируем массив строк

	for (int i = 0; i < sizeof(dict) / sizeof(dict[0]); i++) { // Цикл для вывода исходного массива
		cout << dict[i] << " ";
	}
	cout << endl;

	for (int i = 0; i < sizeof(dict) / sizeof(dict[0]) - 1; i++) { // Цикл для сравнения строк

		if (dict[i].size() == dict[i + 1].size()) { // Если длины строк равны

			sort(dict[i].begin(), dict[i].end()); // Сортируем символы в первой строке
			sort(dict[i + 1].begin(), dict[i + 1].end()); // Сортируем символы во второй строке
		}

		if (dict[i] == dict[i + 1]) { // Если строки одинаковы после сортировки
			cout << "Слово под номером " << i + 1 << " и слово под номером " << i + 2 << " записаны одними и теми же буквами."; // Выводим сообщение о совпадении
		}
	}
}
