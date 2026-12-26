// dllmain.cpp : Определяет точку входа для приложения DLL.
#include "pch.h"

HMODULE g_hModule;                                          // Описатель модуля
const wchar_t* g_szFriendlyName = L"OS13.ComponentHT.COM";    // Дружественное имя компонента
const wchar_t* g_szVerIndProgID = L"OS13.ComponentHT.1";      // Не зависящий от версии ProgID
const wchar_t* g_szProgID = L"OS13.ComponentHT";              // ProgID
long g_cComponents = 0;	//Счетчик активных компонентов	                                // Количество активных компонентов
long g_cServerLocks = 0; //Счетчик блокировок сервера                                   // Счетчик блокировок


BOOL APIENTRY DllMain(HMODULE hModule,
    DWORD  ul_reason_for_call,
    LPVOID lpReserved
)
{
    switch (ul_reason_for_call)
    {
    case DLL_PROCESS_ATTACH://DLL загружена в процесс
        g_hModule = hModule;
        break;
    case DLL_THREAD_ATTACH://в процессе создан новый поток
    case DLL_THREAD_DETACH:
    case DLL_PROCESS_DETACH:
        break;
    }
    return TRUE;
}












/*Этот файл является точкой входа (entry point) для COM DLL. Он содержит:

Глобальные переменные для управления состоянием DLL

Функцию DllMain - обработчик событий жизненного цикла DLL

Определение идентификаторов COM компонента*/
