#include <iostream>
#include <string>
#include <Windows.h>

#define SIZE 5 // Определение размера массива

using namespace std;

union STUFF
{
	// Объединение для хранения информации о человеке
	struct HUMAN
	{
		string FIO; // ФИО
		string education; // Образование
		string speciality; // Специальность
		string subdivision; // Подразделение
		string jobTitle; // Должность
		string salary; // Оклад
		string date; // Дата поступления на предприятие
	};
};

// Структура для отдела кадров
struct HUMAN_RESOURCES_DEPARTMENT
{
	string FIO; // ФИО
	string education; // Образование
	string speciality; // Специальность
	string subdivision; // Подразделение
	string jobTitle; // Должность
	string salary; // Оклад
	string date; // Дата поступления на предприятие

	// Метод для ввода информации о сотруднике из объединения STUFF
	void input(STUFF::HUMAN human)
	{
		FIO = human.FIO;
		education = human.education;
		speciality = human.speciality;
		subdivision = human.subdivision;
		jobTitle = human.jobTitle;
		salary = human.salary;
		date = human.date;
	}

	// Метод для вывода информации о сотруднике
	void output()
	{
		cout << "ФИО: " << FIO << endl;
		cout << "Образование: " << education << endl;
		cout << "Специальность: " << speciality << endl;
		cout << "Подразделение: " << subdivision << endl;
		cout << "Должность: " << jobTitle << endl;
		cout << "Оклад: " << salary << endl;
		cout << "Дата поступления на предприятие: " << date << endl;
	}

	// Метод для поиска сотрудника по должности
	bool search(string jobTitle)
	{
		bool flag = false;

		if (this->jobTitle == jobTitle)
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

	HUMAN_RESOURCES_DEPARTMENT humans[SIZE]; // Создание массива сведений о сотрудниках
	STUFF::HUMAN human; // Создание объекта для хранения информации о сотруднике
	int choice = 0;
	do
	{
		cout << "Выберите вариант: " << endl;
		cout << "1 - Добавить сотрудника" << endl;
		cout << "2 - Вывести информацию о сотруднике" << endl;
		cout << "3 - Поиск сотрудника по должности" << endl;
		cout << "4 - Выход" << endl;

		cin >> choice;

		switch (choice)
		{
		case 1:
		{
			cout << "Введите номер свободного кадра" << endl;
			int number;
			cin >> number;
			if (number <= SIZE)
			{
				cin.ignore();
				cout << "Введите ФИО: ";
				getline(cin, human.FIO);
				cout << "Введите образование: ";
				getline(cin, human.education);
				cout << "Введите специальность: ";
				getline(cin, human.speciality);
				cout << "Введите подразделение: ";
				getline(cin, human.subdivision);
				cout << "Введите должность: ";
				getline(cin, human.jobTitle);
				cout << "Введите оклад: ";
				getline(cin, human.salary);
				cout << "Введите дату поступления на предприятие: ";
				getline(cin, human.date);
				humans[number - 1].input(human); // Вызов метода для ввода информации о сотруднике
			}

			else
			{
				cout << "Ошибка!" << endl;
			}
			break;
		}
		case 2:
		{
			cout << "Введите номер свободного кадра" << endl;
			int number;
			cin >> number;
			if (number <= SIZE)
			{
				humans[number - 1].output(); // Вызов метода для вывода информации о сотруднике
			}
			else
			{
				cout << "Ошибка!" << endl;
			}
			break;
		}
		case 3:
		{
			cout << "Введите должность: ";
			string jobTitle;
			cin.ignore();
			getline(cin, jobTitle);

			for (int i = 0; i < SIZE; i++)
			{
				if (humans[i].search(jobTitle))
				{
					humans[i].output(); // Вывод информации о сотруднике, соответствующем должности
				}
			}
			break;
		}
		}
	} while (choice != 4); // Повторять, пока не выбран выход

	return 0;

}