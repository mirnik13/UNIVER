#include <iostream>
#include <string>
#include <Windows.h>

#define SIZE 5 // Определение размера массива граждан

using namespace std;
// Определение перечисления для пола гражданина
enum SEX 
{
	man = 1, woman
};
// Структура для хранения данных о гражданине
struct CITIZENS 
{
	string FIO; 
	struct BIRTH_DATE // Вложенная структура для хранения даты рождения  
	{
		unsigned int day : 5; 
		unsigned int month : 4; 
		unsigned int year : 11; 
	} date = { 0,0,0 }; 
	string address;
	string sex; 
	// Функция для ввода данных о гражданине
	void input()
	{
		cin.ignore();
		cout << "Введите ФИО: ";
		getline(cin, FIO);
		cout << "Введите дату рождения (дд мм гггг): ";
		unsigned int day = 0, month = 0, year = 0;
		cin >> day >> month >> year;
		if (day < 32 && month < 13 && year < 2049)
		{
			date.day = day; 
			date.month = month; 
			date.year = year; 
		}
		cin.ignore();
		cout << "Введите адрес: ";
		getline(cin, address);
		cout << "Введите пол (1 - мужской, 2 - женский): ";
		int choice = 0;
		cin >> choice;
		switch (choice)
		{
		case SEX::man:
		{
			sex = "Мужской";
			break;
		}
		case SEX::woman:
		{
			sex = "Женский"; 
			break;
		}
		default:
		{
			cout << "Неверный вариант" << endl; 
			break;
		}
		}
	}

	// Функция для вывода информации о гражданине
	void output()
	{
		cout << "ФИО: " << FIO << endl;
		cout << "Дата рождения: " << date.day << " " << date.month << " " << date.year << endl;
		cout << "Адрес: " << address << endl;
		cout << "Пол: " << sex << endl;
	}

	// Функция для удаления информации о гражданине
	void del_citizen()
	{
		FIO = ""; 
		date = { 0,0,0 }; 
		address = ""; 
		sex = ""; 
	}

	// Функция для поиска гражданина по году рождения
	bool search(unsigned int year)
	{
		bool flag = false;

		if (this->date.year == year)
		{
			flag = true; 
		}

		return flag;
	}
};
// Главная функция
int main()
{
	setlocale(LC_ALL, "rus");
	SetConsoleCP(1251);
	SetConsoleOutputCP(1251);

	CITIZENS citizen[SIZE]; // Массив граждан
	int choice;
	do
	{
		cout << "Выберите вариант: " << endl;
		cout << "1 - Добавить горожанина" << endl;
		cout << "2 - Вывести информацию о горожанине" << endl;
		cout << "3 - Удалить информацию о горожанине" << endl;
		cout << "4 - Поиск горожанина по году рождения" << endl;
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
				citizen[number - 1].input(); 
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
				citizen[number - 1].output(); 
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
				citizen[number - 1].del_citizen(); 
			}
			else
			{
				cout << "Ошибка!" << endl;
			}
			break;
		}
		case 4: 
		{
			cout << "Введите год рождения: ";
			int birthYear;
			bool flag = false;
			cin.ignore();
			cin >> birthYear;

			for (int i = 0; i < SIZE; i++)
			{
				if (citizen[i].search(birthYear)) 
				{
					citizen[i].output(); 
					flag = true;
				}
			}
			if (!flag)
			{
				cout << "Горожанин не найден!" << endl; 
			}
			break;
		}
		}
	} while (choice != 5); 

	return 0;
}
