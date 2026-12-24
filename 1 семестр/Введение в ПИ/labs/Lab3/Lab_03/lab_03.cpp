#include <iostream>
//MironNikita2006
// 4d 69 72 6f 6e 4e 69 6b 69 74 61 32 30 30 36  windows1251
//4D 72 6F 6E 4E 69 6B 69 74 61 32 30 30 36 utf-8
//0438 0440 0043e 0043d 0032 0030 0030 0036 004e 0069 006b 0069 0074 0061 utf-16


//МиронНикитаВитальевич2006
//e8 f0 e8 ea e8 f2 e0 c2 e8 f2 e0 eb fc e5 e2 e8 f7 32 30 30 36   windows1251
//d09c 00d0 00b8 00d1 0080 00d0 00be 00d0 00bd 00d0  009d 00d0 00b8 00d0 00ba 00d0 00b8 00d1 0082 00d0 00b0 00d0 0092 00d0 00b8  00d1 0082 00d0 00b0 00d0 00bb 00d1 008c 00d0 00b5 00d0 00b2 00d0 00b8 00d1 0087 0032 0030 0030 0036   utf-8
//041c 0438 0440 043e 043d 041d 0438 043a 0438 0442 0430 0412 0438 0442 0430 043b 044c 0435 0432 0438 0447 0032 0030 0030 0036  utf-16


//Мирон2006Nikita
//e8 f0 ee ed 32 30 30 36 4e 69 6b 69 74 61   windows1251
//00d0 009c 00d0 00b8 00d1 0080 00d0 00be 00d0 00bd 0032 0030 0030 0036 004e 0069 006b 0069 0074 0061  utf-8
// 0041c 0438 0440 043e 043d 0032 0030 0030 0036 004e 0069 006b 0069 0074 0061 utf-16

int main()
{
	int number = 0x12345678;
	char hello[] = "Hello, ";
	char lfie[] = "MironNikita2006";
	char rfie[] = "МиронНикитаВитальевич2006";
	char lr[] = "Мирон2006Nikita";

	wchar_t Lfie[] = L"MironNikita2006";
	wchar_t Rfie[] = L"МиронНикитаВитальевич2006";
	wchar_t LR[] = L"Мирон2006Nikita";


	std::cout << hello << lfie << std::endl;
	return 0;

    
}