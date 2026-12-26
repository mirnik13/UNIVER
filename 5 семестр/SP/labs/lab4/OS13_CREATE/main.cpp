#pragma warning(disable : 4996)

#include <iostream>
#include <windows.h>

#include "../OS13_HTCOM_LIB/pch.h"
#include "../OS13_HTCOM_LIB/OS13_HTCOM_LIB.h"

#ifdef _WIN64
#pragma comment(lib, "../x64/Debug/OS13_HTCOM_LIB.lib")
#else
#pragma comment(lib, "../Debug/OS13_HTCOM_LIB.lib")
#endif

using namespace std;

wchar_t* getWC(const char* c);

int main(int argc, char* argv[])
{
	setlocale(LC_ALL, "Russian");

	try
	{
		cout << "Инициализация компонента:" << endl;
		OS13_HTCOM_HANDEL h = OS13_HTCOM::Init();

		// capacity, secSnapshotInterval, maxKeyLength, maxPayloadLength, fileName
		ht::HtHandle* ht = OS13_HTCOM::HT::create(h, atoi(argv[1]), atoi(argv[2]), atoi(argv[3]), atoi(argv[4]), getWC(argv[5]));

		if (ht)
		{
			cout << "HT-Storage Created" << endl;
			wcout << "filename: " << ht->fileName << endl;
			cout << "secSnapshotInterval: " << ht->secSnapshotInterval << endl;
			cout << "capacity: " << ht->capacity << endl;
			cout << "maxKeyLength: " << ht->maxKeyLength << endl;
			cout << "maxPayloadLength: " << ht->maxPayloadLength << endl;

			OS13_HTCOM::HT::close(h, ht);
		}
		else
			cout << "-- create: error" << endl;

		cout << endl << "Удалить компонент и выгрузить dll, если можно:" << endl;
		OS13_HTCOM::Dispose(h);
	}
	catch (const char* e) { cout << e << endl; }
	catch (int e) { cout << "HRESULT: " << e << endl; }

}
//Функция getWC - преобразование строк
wchar_t* getWC(const char* c)
{
	wchar_t* wc = new wchar_t[strlen(c) + 1];// Выделение памяти
	mbstowcs(wc, c, strlen(c) + 1); // Преобразование ASCII → Unicode

	return wc;
}
/*Эта программа является утилитой для создания хеш-таблицы (HT-Storage) через COM-компонент. Она принимает параметры командной строки, создает новый файл хеш-таблицы с заданными характеристиками и выводит информацию о созданной таблице.
Программа принимает 5 параметров:
argv[1] - capacity (емкость таблицы)
argv[2] - secSnapshotInterval (интервал автосохранения)
argv[3] - maxKeyLength (максимальная длина ключа)
argv[4] - maxPayloadLength (максимальная длина данных)
argv[5] - fileName (имя файла таблицы)

Пример вызова:
HT_Creator.exe 1000 60 256 1024 "my_table.ht"*/