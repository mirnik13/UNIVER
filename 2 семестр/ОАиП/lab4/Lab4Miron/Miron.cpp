#include <iostream>
#include <string>
#include <Windows.h>
#include <fstream>
using namespace std;

// Структура для хранения информации о университете
struct University
{
	string Name; // Наименование
	string Cost; // Цена
	string Count; // Количество
	string Percent; // Процент торговой надбавки
};

int main()
{
	SetConsoleCP(1251); 
	SetConsoleOutputCP(1251); 
	const int size = 2; // Размер массива университетов
	University a[size]; // Массив университетов
	for (int i = 0; i < size; i++)
	{
		cout << "Введите " << i + 1 << " Наименование: "; cin >> a[i].Name; // Ввод наименования
		cout << "Введите " << i + 1 << " Цена: "; cin >> a[i].Cost; // Ввод цены
		cout << "Введите " << i + 1 << " Количество: "; cin >> a[i].Count; // Ввод количества
		cout << "Введите " << i + 1 << " Процент торговой надбавки: "; cin >> a[i].Percent; // Ввод процента надбавки
	}
	string Choice;
	cout << "Введите цену: "; cin >> Choice; // Ввод цены для поиска
	ofstream fout("FILE2.txt"); // Открытие файла для записи
	for (int i = 0; i < 2; i++)
	{
		if (Choice == a[i].Cost) // Поиск по цене
		{
			fout << "Наименование товара: " << a[i].Name << endl; // Запись в файл наименования
			fout << "Цена: " << a[i].Cost << endl; // Запись в файл цены
			fout << "Количество: " << a[i].Count << endl; // Запись в файл количества
			fout << "Процент надбавки: " << a[i].Percent << endl; // Запись в файл процента надбавки
		}
	}
	fout.close(); // Закрытие файла
	
}
