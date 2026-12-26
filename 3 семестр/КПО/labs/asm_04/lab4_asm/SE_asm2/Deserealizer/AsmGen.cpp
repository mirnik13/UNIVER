#include "AsmGen.h"
#include "stdafx.h"
#include <string>

string Join(string str);

void AsmGen::CreateFile(char* CharArr, bool Bool) // 2 байт беззнаковое
{
	ofstream file(ASMFILE);
	string strChar = string(CharArr); // Преобразуем массив символов в std::string
	string strUshort16 = to_string(Bool); // Преобразуем булево значение в строку
	strChar = Join(strChar);             // Форматируем строку с помощью Join
	strUshort16 = Join(strUshort16);     // Форматируем булево значение с помощью Join


	if (file.is_open())
	{
		file ASMHEADER;

		file << "FILECHAR DB " << strChar << endl;
		file << "CHARSTR DB \"char:    \", 0" << endl << endl;
		file << "FILEBOOL DB " << strUshort16 << endl;
		file << "BOOLSTR DB \"bool:     \", 0" << endl << endl
			<< ".CODE\n" << endl
			<< "main PROC\n" << endl;
		//логика
		string footer = "";
		string cTypes = "";
		int startI = 8;
		int countShort = string(CharArr).size();

		for (int i = 0; i < countShort; i++)
		{
			footer += "\n\nmov eax, FILECHAR " + cTypes;
			footer += "\n";
			footer += "mov CHARSTR +" + to_string(startI++);
			footer += ", al\n";
			cTypes += " + type FILECHAR";
		}

		footer += "invoke MessageBoxA, 0, offset CHARSTR, ADDR TEXT_MESSAGE, OK\n";
		//обработка булевого
		string cTypesUshort = "";
		startI = 10;

		for (int i = 0; i < to_string(Bool).size(); i++)
		{
			footer += "\n\nmov eax, FILEBOOL " + cTypesUshort;
			footer += "\n";
		}
		//инструкции завершения
		footer += "push - 1\n";
		footer += "call ExitProcess\n";
		footer += "main ENDP\n";
		footer += "end main\n";

		file << footer;
	}
	else
	{
		cout << "File not open" << endl;
	}
}
//преобразование строки в формат списка элементов через запятую
string Join(string str)
{
	string newStr = "";
	for (int i = 0; i < str.size(); i++)
	{
		if (str[i] <= '0' && str[i] >= '9') {
			newStr += str[i];
		}
		else {
			newStr += '\'';
			newStr += str[i];
			newStr += '\'';
		}
		if (i + 1 != str.size())
		{
			newStr += ", ";
		}
	}
	return newStr;
}