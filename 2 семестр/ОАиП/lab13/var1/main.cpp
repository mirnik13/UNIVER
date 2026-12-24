#include "Hash.h"
#include <iostream>
#include <string> // Используется для работы со строками

using namespace std;

// Структура данных для хранения элемента (ключ-значение)
struct AAA {
	int key;
	string mas; // Используется string для удобства работы с текстом
	AAA(int k, const string& z) : key(k), mas(z) {} // Конструктор
	AAA() {} // Пустой конструктор
};

// Хеш-функция (берет ключ элемента)
int key(void* d) {
	AAA* f = (AAA*)d;
	return f->key;
}

// Функция для печати элемента
void AAA_print(void* d) {
	cout << " ключ: " << ((AAA*)d)->key << " - " << ((AAA*)d)->mas << endl;
}

int main() {
	setlocale(LC_ALL, "rus");

	// Примеры элементов
	AAA* a1 = new AAA(1, "one");
	AAA* a12 = new AAA(1, "one2");
	AAA* a13 = new AAA(1, "one3");
	AAA* a2 = new AAA(2, "two");
	AAA* a3 = new AAA(3, "three");
	AAA* a4 = new AAA(4, "four");
	AAA* a42 = new AAA(4, "four2");
	AAA* a5 = new AAA(5, "five");
	AAA* a6 = new AAA(6, "six");
	AAA* a62 = new AAA(6, "six2");
	AAA* a7 = new AAA(7, "seven");
	AAA* a8 = new AAA(8, "eight");
	AAA* a71 = new AAA(7, "seven1");
	AAA* a81 = new AAA(8, "eight2");
	AAA* a72 = new AAA(7, "seven2");
	AAA* a73 = new AAA(7, "seven3");

	int siz = 16, choice, k;
	cout << "Введите размер хеш-таблицы: ";
	cin >> siz;

	// Создание хеш-таблицы
	Object H = Object(siz, key);

	// Демонстрация работы хеш-таблицы
	while (true) {
		cout << "1 - Вывод хеш-таблицы" << endl;
		cout << "2 - Добавление элемента" << endl;
		cout << "3 - Удаление элемента" << endl;
		cout << "4 - Поиск элемента" << endl;
		cout << "0 - Выход" << endl;
		cout << "Сделайте выбор: ";
		cin >> choice;

		switch (choice) {
		case 0:
			exit(0);
		case 1:
			H.scan(AAA_print); // Вывод хеш-таблицы
			break;
		case 2: {
			// Добавление нового элемента 
			AAA* a = new AAA;
			char* str = new char[20];
			cout << "введите ключ" << endl;	cin >> k;
			a->key = k;
			cout << "введите строку" << endl; cin >> str;
			a->mas = str;
			cout << H.N << " " << H.size << endl;

			if ((double)H.N > ((double)(H.size) * 0.5F)) // 12 вариант // if ((double)H.N > (double)(H.size) * 0.7) ----- 14 вариант
			{
				cout << "Таблица заполнена на 50%(50% = " << ((double)(H.size) * 0.5) << " количество элементов в таблице " << H.N << ") Расширяется в 2 раза" << endl;
				Object H1 = create(H.size * 2, key); //	Object H1 = create(H.size*3, key); ------ 14 вариант
				for (int i = 0; i < H.size; i++)
				{
					H1.data[i] = H.data[i];
				}
				H1.N = H.N;
				H1.insert(a);
				H = H1;
			}
			else
				H.insert(a);
		} break;
		case 3: {  cout << "введите ключ для удаления" << endl;
			cin >> k;
			H.deleteByKey(k);
		}  break;
		case 4: {  cout << "введите ключ для поиска" << endl;
			cin >> k;
			if (H.search(k) == NULL)
				cout << "Элемент не найден" << endl;
			else
				AAA_print(H.search(k));
		}  break;
		}
	}
	return 0;
}
