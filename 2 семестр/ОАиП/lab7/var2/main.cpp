#include <iostream>
#include <fstream>
#include "myStack.h"

using namespace std;

void push(char x, Stack*& myStk) //Добавление элемента х в стек
{
	Stack* e = new Stack; //выделение памяти для нового элемента
	e->data = x; //запись элемента x в поле data
	e->next = myStk; //перенос вершины на следующий элемент 
	e->before = nullptr; //перенос вершины на предыдущий элемент 
	myStk = e; //сдвиг вершины на позицию вперед

}

char pop(Stack*& myStk) //Извлечение (удаление) элемента из стека
{
	if (myStk == NULL)
	{
		cout << "Стек пуст!" << endl;
		return -1; //если стек пуст - возврат (-1) 
	}
	else
	{
		Stack* e = myStk; //е-переменная для хранения адреса элемента
		char x = myStk->data; //запись элемента из поля data в перем. x 
		if (myStk)
			myStk = myStk->next; //перенос вершины
		delete e;
		return x;
	}
}

void toFile(Stack*& myStk) //Запись в файл
{
	Stack* e = myStk;
	Stack buf;
	ofstream frm("mStack.dat");
	if (frm.fail())
	{
		cout << "\n Ошибка открытия файла";
		exit(1);
	}
	while (e)
	{
		buf = *e;
		frm.write((char*)&buf, sizeof(Stack));
		e = e->next;
	}
	frm.close();
	cout << "Стек записан в файл mStack.dat\n";
}

void fromFile(Stack*& myStk) //Считывание из файла
{
	Stack buf, * p = nullptr, * e = nullptr;
	ifstream frm("mStack.dat");
	if (frm.fail())
	{
		cout << "\n Ошибка открытия файла";
		exit(1);
	}
	frm.seekg(0);
	frm.read((char*)&buf, sizeof(Stack));
	while (!frm.eof())
	{
		push(buf.data, e);
		frm.read((char*)&buf, sizeof(Stack));
	}
	frm.close();
	while (e != NULL)
	{
		buf.data = pop(e);
		push(buf.data, p);
		myStk = p;
	}
	cout << "\nСтек считан из файла mStack.dat\n\n";
}

void show(Stack*& myStk) //Вывод стека с очисткой
{
	Stack* e = myStk;
	if (e == NULL)
		cout << "Стек пуст!" << endl;
	while (e != NULL)
	{
		cout << e->data << " ";
		e = e->next;
	}
	cout << endl;
}

void clear(Stack*& myStk)
{
	while (myStk != nullptr)
	{
		Stack* temp = myStk;
		myStk = myStk->next;
		delete temp;
	}
	cout << "\nСтек пуст.\n";
}

void Delete(Stack*& myStk)
{
	Stack* prev = nullptr; // Указатель на предыдущий элемент
	Stack* current = myStk; // Указатель на текущий элемент, начиная с головы стека

	while (current != nullptr) // Пока не достигнут конец стека
	{
		if (current->data < 0) // Если значение текущего элемента отрицательное
		{
			cout << "Удаленный элемент: " << current->data << endl; // Выводим значение удаляемого элемента
			if (prev == nullptr) // Если удаляемый элемент - голова стека
			{
				myStk = current->next; // Переназначаем указатель на голову стека на следующий элемент
			}
			else
			{
				prev->next = current->next; // Переназначаем указатель предыдущего элемента на следующий после удаляемого
			}

			delete current; // Удаляем текущий элемент
			return; 
		}

		prev = current; // Сохраняем указатель на текущий элемент как предыдущий
		current = current->next; // Переходим к следующему элементу стека
	}
} 

