#include <iostream>
using namespace std;
int main() {
	
	setlocale(LC_CTYPE, "Russian");
	int A, n, p; char tmp[33];
	
	cout << "Введите число А: "; 
	cin >> A;
	
	_itoa_s(A, tmp, 2); //переводим число А в двоичный код
	
	cout << "Число А: " << tmp;
	
	cout << "Введите количество инвертируемых битов:  " ; 
	cin >> n;
	
	cout << "Введите позицию с которого число А будет инвертироваться влево:  " ; 
	cin >> p;
	
	int maskA = (1 << (n)) - 1; //сдвигаем маску на указанное кол-во
	
	_itoa_s(A & ~(maskA << p - 1), tmp, 2); //инвертируем биты в числе А влево от заданной позиции
	
	cout << "Результат: " << tmp;
}
