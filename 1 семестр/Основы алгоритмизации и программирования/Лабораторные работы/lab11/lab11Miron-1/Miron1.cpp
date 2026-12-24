#include <iostream> 
using namespace std;
int main()
{
	setlocale(LC_CTYPE, "Russian");
	int A, maskA = 0b01010;char tmp[33];
	
	cout << "Введите число А ";
	cin >> A;
	
	_itoa_s(A, tmp, 2);//переводим число A в двоичный код
	cout << " Число А в двоичном коде: " << tmp << endl;
	
	_itoa_s(maskA, tmp, 2);//переводим maskA в двоичный код
	cout << " Маска для А: " << tmp << endl;
	
	_itoa_s(A | maskA, tmp, 2);//подключаем битовую операцию или, которая отвечает за то, что если какой-то бит в одном из операндов равен 1, то результирующий бит тоже будет 1 и переводим результат в двоичный код
	cout << " Результат: " << tmp;
}
