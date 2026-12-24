#include <iostream>
using namespace std;

int main() {
	setlocale(LC_CTYPE, "Russian");
	int A; char tmp[33];
	
	cout << "Введите число A: " ; 
	cin >> A;
	_itoa_s(A, tmp, 2); //переводим число А в двоичный код
	
	cout << "Число А: " << tmp << endl;
	_itoa_s(0x36, tmp, 2); //переводим десятичный вариант маски числа А в двоичный 
	
	cout << "Маска числа А: " << tmp << endl;
	_itoa_s(A | 0x36, tmp, 2); //подставляем 0 в каждый 3 бит
	
	cout << "Результат: " << tmp;
}
