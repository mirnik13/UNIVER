#include <iostream>
#include <string>
#include <Windows.h>

#define SIZE 5 // Определение размера массива

using namespace std;

union DATE_EXAM
{
	unsigned int day;
	unsigned int month;
	unsigned int year;
} date; // Объединение для хранения дня, месяца и года

// Структура для хранения данных о преподавателе
struct TEACHERS
{
	string surname; // Фамилия преподавателя
	string exam; // Название экзамена
	struct DATE
	{
		unsigned int day : 5; // День
		unsigned int month : 4; // Месяц
		unsigned int year : 11; // Год
	} date_exam = { 0,0,0 }; // Дата экзамена

	// Метод для ввода данных о преподавателе
	void input()
	{
		cin.ignore();
		cout << "Введите фамилию преподавателя: ";
		getline(cin, surname);
		cout << "Введите название экзамена: ";
		getline(cin, exam);
		cout << "Введите дату экзамена (дд мм гггг): " << endl;
		cout << "Введите день: ";
		cin >> date.day;
		if (date.day < 32); // Ненужное условие - не оказывает влияния
		{
			date_exam.day = date.day; // Присваивание значения дня
		}
		cout << "Введите месяц: ";
		cin >> date.month;
		if (date.month < 13); // Ненужное условие - не оказывает влияния
		{
			date_exam.month = date.month; // Присваивание значения месяца
		}
		cout << "Введите год: ";
		cin >> date.year;
		if (date.year < 2049); // Ненужное условие - не оказывает влияния
		{
			date_exam.year = date.year; // Присваивание значения года
		}
	}

	// Метод для вывода данных о преподавателе
	void output()
	{
		cout << "Фамилия преподавателя: " << surname << endl;
		cout << "Название экзамена: " << exam << endl;
		cout << "Дата экзамена: " << date_exam.day << " " << date_exam.month << " " << date_exam.year << endl;
	}

	// Метод для поиска преподавателя по фамилии
	bool search(string surname)
	{
		bool flag = false;

		if (this->surname == surname) // Сравнение фамилии с заданной
		{
			flag = true; // Флаг устанавливается, если фамилия найдена
		}

		return flag;
	}
};


int main()
{
	setlocale(LC_ALL, "rus"); // Установка локали для отображения русского текста
	SetConsoleCP(1251); // Установка кодовой страницы ввода
	SetConsoleOutputCP(1251); // Установка кодовой страницы вывода

	TEACHERS teacher[SIZE]; // Создание массива структур TEACHERS
	int choice;
	do
	{
		cout << "Выберите вариант: " << endl;
		cout << "1 - Добавить преподавателя" << endl;
		cout << "2 - Вывести информацию о преподавателе" << endl;
		cout << "3 - Поиск преподавателя по фамилии" << endl;
		cout << "4 - Выход" << endl;

		cin >> choice;

		switch (choice)
		{
		case 1: // Добавить преподавателя
		{
			cout << "Введите номер пустой записи" << endl;
			int number;
			cin >> number;
			if (number <= SIZE)
			{
				teacher[number - 1].input(); // Вызов метода для ввода данных о преподавателе
			}
			else
			{
				cout << "Ошибка!" << endl;
			}
			break;
		}
		case 2: // Вывести информацию о преподавателе
		{
			cout << "Введите номер записи" << endl;
			int number;
			cin >> number;
			if (number <= SIZE)
			{
				teacher[number - 1].output(); // Вызов метода для вывода данных о преподавателе
			}
			else
			{
				cout << "Ошибка!" << endl;
			}
			break;
		}
		case 3: // Поиск преподавателя по фамилии
		{
			cin.ignore();
			cout << "Введите фамилию: ";
			string surname;
			getline(cin, surname);
			bool flag = false;

			for (int i = 0; i < SIZE; i++)
			{
				if (teacher[i].search(surname))
				{
					teacher[i].output(); // Вывод информации о преподавателе с заданной фамилией
					flag = true;
				}
			}
			if (!flag)
			{
				cout << "Преподаватель не найден!" << endl;
			}
			break;
		}
		}
	} while (choice != 4); // Повторять, пока не выбран выход

	return 0;
}

