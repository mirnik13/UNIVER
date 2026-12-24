#include <iostream>
#include <string>
#include <Windows.h>

#define SIZE 5 // Определение размера массива

using namespace std;

enum JOB_TITLE
{
	director = 1, zam, buhgalter, kadri, kontroler
};

// Структура для хранения данных о сотруднике
struct HUMAN_RESOURCES_DEPARTMENT
{
	string FIO; // ФИО
	string education; // Образование
	string speciality; // Специальность
	string subdivision; // Подразделение
	string jobTitle; // Должность
	string salary; // Оклад
	struct DATE
	{
		unsigned int day : 5; // День
		unsigned int month : 4; // Месяц
		unsigned int year : 11; // Год
	} date = { 0,0,0 }; // Дата поступления на предприятие

	// Метод для ввода данных о сотруднике
	void input()
	{
		cin.ignore();
		cout << "Введите ФИО: ";
		getline(cin, FIO);
		cout << "Введите образование: ";
		getline(cin, education);
		cout << "Введите специальность: ";
		getline(cin, speciality);
		cout << "Введите подразделение: ";
		getline(cin, subdivision);
		cout << "Введите должность (1 - director, 2 - zam, 3 - buhgalter, 4 - kadri, 5 - kontroler): ";
		unsigned int choice = 0;
		cin >> choice;
		switch (choice)
		{
		case JOB_TITLE::director:
			jobTitle = "директор";
			break;
		case JOB_TITLE::zam:
			jobTitle = "заместитель директора";
			break;
		case JOB_TITLE::buhgalter:
			jobTitle = "бухгалтер";
			break;
		case JOB_TITLE::kadri:
			jobTitle = "директор кадров";
			break;
		case JOB_TITLE::kontroler:
			jobTitle = "Контролёр работы";
			break;
		default:
			cout << "Выбран неверный вариант" << endl;
			break;
		}
		cin.ignore();
	REPEAT_DATE:
		cout << "Введите дату (дд мм гггг): ";
		unsigned int day = 0, month = 0, year = 0;
		cin >> day >> month >> year;
		if (day < 32 && month < 13 && year < 2049)
		{
			date.day = day;
			date.month = month;
			date.year = year;
		}
		else
		{
			cout << "Дата введена неверно!" << endl;
			goto REPEAT_DATE;
		}
	}

	// Метод для вывода данных о сотруднике
	void output()
	{
		cout << "ФИО: " << FIO << endl;
		cout << "Образование: " << education << endl;
		cout << "Специальность: " << speciality << endl;
		cout << "Подразделение: " << subdivision << endl;
		cout << "Должность: " << jobTitle << endl;
		cout << "Оклад: " << salary << endl;
		cout << "Дата поступления на предприятие: " << date.day << " " << date.month << " " << date.year << endl;
	}

	// Метод для удаления данных о сотруднике
	void del_data()
	{
		FIO = "";
		education = "";
		speciality = "";
		subdivision = "";
		jobTitle = "";
		salary = "";
		date = { 0,0,0 };
	}

	// Метод для поиска сотрудника по стажу
	bool search(unsigned int exp)
	{
		unsigned int experience = 2023 - date.year; // Рассчитываем стаж
		bool flag = false;

		if (experience == exp)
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

	HUMAN_RESOURCES_DEPARTMENT humans[SIZE]; // Создание массива структур HUMAN_RESOURCES_DEPARTMENT
	int choice;
	do
	{
		cout << "Выберите вариант: " << endl;
		cout << "1 - Добавить сотрудника" << endl;
		cout << "2 - Вывести данные о сотруднике" << endl;
		cout << "3 - Удалить данные о сотруднике" << endl;
		cout << "4 - Поиск сотрудника по стажу" << endl;
		cout << "5 - Выход" << endl;

		cin >> choice;

		switch (choice)
		{
		case 1: // Добавить сотрудника
		{
			cout << "Введите номер пустой записи" << endl;
			int number;
			cin >> number;
			if (number <= SIZE)
			{
				humans[number - 1].input(); // Вызов метода для ввода данных о сотруднике
			}
			else
			{
				cout << "Ошибка!" << endl;
			}
			break;
		}
		case 2: // Вывести данные о сотруднике
		{
			cout << "Введите номер записи" << endl;
			int number;
			cin >> number;
			if (number <= SIZE)
			{
				humans[number - 1].output(); // Вызов метода для вывода данных о сотруднике
			}
			else
			{
				cout << "Ошибка!" << endl;
			}
			break;
		}
		case 3: // Удалить данные о сотруднике
		{
			cout << "Введите номер записи" << endl;
			int number;
			cin >> number;
			if (number <= SIZE)
			{
				humans[number - 1].del_data(); // Вызов метода для удаления данных о сотруднике
			}
			else
			{
				cout << "Ошибка!" << endl;
			}
			break;
		}
		case 4: // Поиск сотрудника по стажу
		{
			cout << "Введите стаж: ";
			unsigned int experience;
			bool flag = false;
			cin.ignore();
			cin >> experience;

			for (int i = 0; i < SIZE; i++)
			{
				if (humans[i].search(experience))
				{
					humans[i].output(); // Вывод данных о сотруднике с соответствующим стажем
					flag = true;
				}
			}
			if (!flag)
			{
				cout << "Сотрудник с таким стажем не найден!" << endl;
			}
			break;
		}
		}
	} while (choice != 5); // Повторять, пока не выбран выход

	return 0;
}

