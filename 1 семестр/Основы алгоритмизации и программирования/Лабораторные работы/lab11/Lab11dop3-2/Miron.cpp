#include <iostream>
using namespace std;
int main() {
	setlocale(LC_CTYPE, "Russian");
	int A, n, p; char tmp[33];
	
	cout << "Введите число А: "; 
	cin >> A;
	
	_itoa_s(A, tmp, 2); //переводим число А в двоичный код
	
	cout << "Число А: " << tmp;
	cout << "Введите количество битов:  "; 
	cin >> n;
	
	cout << "С какого бита мы устанавливаем ноль:  "; 
	cin >> p;
	
	int maskA = (1 << (n)) - 1; //сдвигаем маску на кол-во, которое ввёл пользователь
	
	_itoa_s(A & ~(maskA << p - 1), tmp, 2); //устанавливаем в 0 n битов в числе А
	
	cout << "Результат: " << tmp;
}
