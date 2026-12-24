#include <iostream>
using namespace std;
int main() {
	setlocale(LC_CTYPE, "Russian");
	int A; char tmp[33];
	
	cout << "Введите число А: "; 
	cin >> A;
	_itoa_s(A, tmp, 2); //переводим А в двоичный код
	
	cout << "Число А: " << tmp << endl;
	_itoa_s(0x126, tmp, 2); //переводим десятичный вариант маски в двоичный 
	
	cout << "Маска А: " << tmp << endl;
	_itoa_s((A & 0x126) >> 1, tmp, 2); //выводим 6 бит целого числа А, начиная со второго бита
	
	cout << "Результат: " << tmp << endl;

}
