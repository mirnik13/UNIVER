#include <iostream>
#include <string>
#include <Windows.h>

#define SIZE 5 // Определение размера массива

using namespace std;

enum BRAND
{
	lamborgini = 1, rollsroyse, BMW, tesla, audi
};

struct NOTEBOOK_CAR
{
	string brand; // Марка авто
	string color; // Цвет авто
	string WIN; // Уникальный номер VIN
	struct DATEISSUE
	{
		unsigned int day : 5; // День выпуска
		unsigned int month : 4; // Месяц выпуска
		unsigned int year : 11; // Год выпуска
	} dateIssue = { 0,0,0 }; // Дата выпуска
	string type; // Тип кузова
	string inspectionDate; // Дата последнего тех.осмотра
	string owner; // Владелец

	// Метод для ввода данных о машине
	void input()
	{
		cin.ignore();
		cout << "Выберите марку авто (1 - lamborgini, 2 - rollsroyse, 3 - BMW, 4 - tesla, 5 - audi)" << endl;
		unsigned int choice = 0;
		cin >> choice;
		// Установка марки автомобиля в соответствии с выбором
		switch (choice)
		{
		case BRAND::lamborgini: { brand = "lamborgini"; break; }
		case BRAND::rollsroyse: { brand = "rollsroyse"; break; }
		case BRAND::BMW: { brand = "BMW"; break; }
		case BRAND::tesla: { brand = "tesla"; break; }
		case BRAND::audi: { brand = "audi"; break; }
		default: { cout << "Выбран неверный вариант" << endl; break; }
		}
		cin.ignore();
		cout << "Введите цвет авто: ";
		getline(cin, color);
		cout << "Введите WIN: ";
		getline(cin, WIN);
	REPEAT_DATE:
		cout << "Введите дату выпуска авто (дд мм гггг): ";
		unsigned int day = 0, month = 0, year = 0;
		cin >> day >> month >> year;
		// Повтор ввода даты, если введены некорректные значения
		if (day < 32 && month < 13 && year < 2049)
		{
			dateIssue.day = day;
			dateIssue.month = month;
			dateIssue.year = year;
		}
		else
		{
			cout << "Ошибка ввода даты!" << endl;
			goto REPEAT_DATE;
		}
		cin.ignore();
		cout << "Введите тип кузова: ";
		getline(cin, type);
		cout << "Введите дату последнего тех.осмотра: ";
		getline(cin, inspectionDate);
		cout << "Введите владельца: ";
		getline(cin, owner);
	}

	// Метод для вывода информации о машине
	void output()
	{
		cout << "Марка авто: " << brand << endl;
		cout << "Цвет авто: " << color << endl;
		cout << "WIN: " << WIN << endl;
		cout << "Дата выпуска авто: " << dateIssue.day << " " << dateIssue.month << " " << dateIssue.year << endl;
		cout << "Тип кузова: " << type << endl;
		cout << "Дата последнего тех.осмотра: " << inspectionDate << endl;
		cout << "Владелец: " << owner << endl;
	}

	// Метод для удаления записи о машине
	void del_note()
	{
		brand = "";
		color = "";
		WIN = "";
		dateIssue = { 0,0,0 };
		type = "";
		inspectionDate = "";
		owner = "";
	}

	// Метод для поиска машины по VIN
	bool search(string WIN)
	{
		// Проверка соответствия VIN
		bool flag = false;
		if (this->WIN == WIN)
		{
			flag = true;
		}
		return flag;
	}
};

int main()
{
	setlocale(LC_ALL, "rus"); // Установка локали для отображения русского текста
	SetConsoleCP(1251); // Установка кодовой страницы ввода
	SetConsoleOutputCP(1251); // Установка кодовой страницы вывода

	NOTEBOOK_CAR note_car[SIZE]; // Создание массива заметок о машинах
	int choice;
	do
	{
		cout << "Выберите вариант: " << endl;
		cout << "1 - Добавить заметку о машине" << endl;
		cout << "2 - Вывести заметку о машине" << endl;
		cout << "3 - Удалить заметку о машине" << endl;
		cout << "4 - Поиск машины по WIN" << endl;
		cout << "5 - Выход" << endl;

		cin >> choice;

		switch (choice)
		{
		case 1:
		{
			cout << "Введите номер пустой записи" << endl;
			int number;
			cin >> number;
			if (number <= SIZE)
			{
				note_car[number - 1].input(); // Вызов метода для ввода данных о машине
			}
			else
			{
				cout << "Ошибка!" << endl;
			}
			break;
		}
		case 2:
		{
			cout << "Введите номер записи" << endl;
			int number;
			cin >> number;
			if (number <= SIZE)
			{
				note_car[number - 1].output(); // Вызов метода для вывода данных о машине
			}
			else
			{
				cout << "Ошибка!" << endl;
			}
			break;
		}
		case 3:
		{
			cout << "Введите номер записи" << endl;
			int number;
			cin >> number;
			if (number <= SIZE)
			{
				note_car[number - 1].del_note(); // Вызов метода для удаления данных о машине
			}
			else
			{
				cout << "Ошибка!" << endl;
			}
			break;
		}
		case 4:
		{
			cout << "Введите WIN: ";
			string WIN;
			cin.ignore();
			getline(cin, WIN);

			for (int i = 0; i < SIZE; i++)
			{
				if (note_car[i].search(WIN)) // Поиск машины по WIN
				{
					note_car[i].output(); // Вывод данных о найденной машине
				}
			}
			break;
		}
		}
	} while (choice != 5); // Повторять, пока не выбран выход

	return 0;
}

