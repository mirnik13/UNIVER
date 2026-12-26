#define _CRT_SECURE_NO_WARNINGS
#include <iostream>
#include "HT_LIB.h"
#include <wchar.h>
/*
OS14_START.exe "../HT/test.ht"            # Без аутентификации
OS14_START.exe "../HT/test.ht" "HTUser02" "123"  # С аутентификацией*/
wchar_t* GetWC(const char* c)
{
	wchar_t* wc = new wchar_t[strlen(c) + 1];
	mbstowcs(wc, c, strlen(c) + 1);

	return wc;
}
//открытие файла хранилища
int main(int argc, char* argv[])
{
	OS13HANDEL ht = nullptr;

	wchar_t* fileName{ nullptr };
	const std::wstring directoryPath = L"..\\..\\HT";
	std::wstring filePath(L"..\\HT\\test.ht");
	wchar_t* HTUsers{nullptr};
	wchar_t* HTPassword{nullptr};

	try {

		if (argv[1]) 
		{
			fileName = GetWC(argv[1]);
			std::wstring s(directoryPath);
			s += L"\\" + std::wstring(fileName);
			filePath = s;
			if(argc == 4)
			{
				HTUsers = GetWC(argv[2]);//имя пользователя
				std::wcout << HTUsers << std::endl;
				HTPassword = GetWC(argv[3]);//пароль
			}
		}
		else
			std::cout << "Using default file path" << std::endl;
		//создание экземпляра объекта HT
		ht = HT_LIB::Init();
		if (ht == NULL)
			throw "Error init com";
		if (HTUsers == nullptr || HTPassword == nullptr)
		{
			// Режим 1: Открытие для текущего пользователя
			if (!HT_LIB::HT::Open(ht, filePath.c_str()))
				throw "Error open";
		}
		else
		{  // Режим 2: Открытие с указанным пользователем и паролем
			if (!HT_LIB::HT::Open(ht, HTUsers, HTPassword, filePath))
				throw "Error open";
		}

		std::cout << "HT-Storage Open " << std::endl;

		std::wstring eventName{ fileName };
		eventName += L"E";
		HANDLE hStopEvent = CreateEvent(NULL,
			TRUE, //FALSE - автоматический сброс; TRUE - ручной
			FALSE,
			eventName.c_str());

		while (WaitForSingleObject(hStopEvent, 0) == WAIT_TIMEOUT)
		{
		}

		HT_LIB::Dispose(ht);
		return 0;
	}
	catch (const char* err)
	{
		std::cout << "\t" << err << std::endl;
		return 1;
	}
}
