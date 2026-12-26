#include "pch.h"
#include "Registry.h"
#include "HTFactory.h"
#include "HT.h"
#include "Seqlog.h"

HMODULE hmodule;//дескриптор

BOOL APIENTRY DllMain(HMODULE hModule, DWORD ul_reason_for_call, LPVOID lpReserved)
{
    switch (ul_reason_for_call)
    {
    case DLL_PROCESS_ATTACH:// DLL загружается в процесс
        hmodule = hModule;//// сохраняем handle модуля для использования в регистрации
        break;
    case DLL_THREAD_ATTACH://// создается новый поток в процессе
    case DLL_THREAD_DETACH://// поток завершается
    case DLL_PROCESS_DETACH:  // DLL выгружается из процесса
        break;
    }
    return TRUE;
}
//получение фабрики классов
STDAPI DllGetClassObject(const CLSID& clsid, const IID& iid, void** ppvObject)
{
    SEQ;//// начало записи в лог
    HRESULT rc;
    HTFactory* pF{ nullptr };
    // Проверяем, запрашивается ли фабрика для нашего CLSID
    if (clsid != CLSID_HT)
        rc = CLASS_E_CLASSNOTAVAILABLE;
    else if ((pF = new HTFactory()) == NULL)
        rc = E_OUTOFMEMORY;// не удалось выделить память
    else
    {
        rc = pF->QueryInterface(iid, ppvObject);
        pF->Release();
    }
    LOG("DllGetClassObject: rc = ", rc);
    return rc;
}
//проверка возможности выгрузки
STDAPI DllCanUnloadNow(void)
{
    SEQ;
    HRESULT rc{ E_UNEXPECTED };
    if (g_lObjs == 0 && g_lLocks == 0)
        rc = S_OK;
    else
        rc = S_FALSE;//// нельзя выгружать - есть активные объекты
    LOG("DllCanUnloadNow: rc = ", rc);
    return rc;
}
//регистрация

STDAPI DllRegisterServer(void)
{
    SEQ;
    HRESULT rc = RegisterServer(hmodule, CLSID_HT, FriendlyName, VerIndProg, ProgID);
    LOG("DllRegisterServer: rc = ", rc);
    return rc;
}
//отмены регистрации

STDAPI DllUnregisterServer(void)
{
    SEQ;
    HRESULT rc = UnregisterServer(CLSID_HT, VerIndProg, ProgID);
    LOG("DllRegisterServer: rc = ", rc);
    return rc;
}

STDAPI DllInstall(BOOL b, PCWSTR s)
{
    SEQ;
    LOG("DllInstall: rc = ", S_OK);
    return S_OK;
}