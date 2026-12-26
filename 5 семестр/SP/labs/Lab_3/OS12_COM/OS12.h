#pragma once
#include <Unknwn.h>
#include <Windows.h>
	
// {9FF81562-1CB3-44DA-B6F3-1738D9735550}
static const GUID IID_IAdder =
{ 0x9ff81562, 0x1cb3, 0x44da, { 0xb6, 0xf3, 0x17, 0x38, 0xd9, 0x73, 0x55, 0x50 } };

// {FB90C637-EE03-462E-8AF6-6C3C1DA56904}
static const GUID IID_IMultiplier =
{ 0xfb90c637, 0xee03, 0x462e, { 0x8a, 0xf6, 0x6c, 0x3c, 0x1d, 0xa5, 0x69, 0x4 } };


static const GUID CLSID_OS12 =
{ 0xc421f64e, 0x69d3, 0x4641, { 0xa0, 0x53, 0x52, 0x67, 0x5b, 0x77, 0x89, 0x11 } };
// {78C7D6A8-2442-42BB-BD15-508FF199B844}








__interface IAdder :public IUnknown {
	
	virtual HRESULT __stdcall Add(const double x, const double y, double& z) = 0;
	virtual HRESULT __stdcall Sub(const double x, const double y, double& z) = 0;
};

__interface IMultiplier :public IUnknown {
	virtual HRESULT __stdcall Mul(const double x, const double y, double& z) = 0;
	virtual HRESULT __stdcall Div(const double x, const double y, double& z) = 0;
};


//a function to create an instance of OS12 COM object(Used by MathFactory and implemented in OS12.cpp)
HRESULT CreateOS12Instance(REFIID riid, void** ppv);

extern LONG g_cObjects;
extern LONG g_cServerLocks;
