#include <iostream> 
using namespace std;

void main()
{
	setlocale(LC_CTYPE, "Russian");
	int A, B, n, m;char tmp[33];
	
	cout << "Первое число A = ";
	cin >> A;
	cout << "Второе число B = ";
	cin >> B;
	cout << "Извлекаем 3 бита числа А, начиная с позиции: ";
	cin >> n;
	cout << "Вставляем в число В 3 бита числа А, начиная с позиции : ";
	cin >> m;

	_itoa_s(A, tmp, 2);//переводим число А в двоичный код
	cout << " Число А: " << tmp << endl;
	
	_itoa_s(B, tmp, 2);//переводим число В в двоичный код
	cout << " Число B: " << tmp << endl;

	int maskA = ((1 << 3) - 1) << n;//подклюяаем маску для A
	
	_itoa_s(maskA, tmp, 2);//переводим maskA в двоичный код 
	cout << " Маска для А: " << tmp << endl;

	_itoa_s((A & maskA) >> 1, tmp, 2);//находим выделенные биты в числе А
	cout << " Выделенные биты А: " << tmp << endl;
	
	int maskB = ((1 << 3) - 1) << n;//подклюяаем маску для В
	
	_itoa_s(maskB, tmp, 2);//переводим maskaB в двоичный код 
	cout << " Маска для B: " << tmp << endl;

	_itoa_s(B & maskB, tmp, 2);//находим очищенные биты в В
	cout << " Очищены биты в В: " << tmp << endl;

	_itoa_s(((B & maskB) | ((A & maskA) >> 1)), tmp, 2);//находим результат и переводим её в двоичный код
	cout << " Результат: " << tmp;
}
