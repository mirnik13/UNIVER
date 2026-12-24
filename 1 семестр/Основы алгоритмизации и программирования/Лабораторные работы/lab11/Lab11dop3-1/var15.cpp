#include <iostream>
using namespace std;
int main() {
	
	setlocale(LC_CTYPE, "Russian");
	int A; char tmp[33];
	
	cout << "Введите число А: ";//просим пользоватпеля ввести число А
	cin >> A;
	
	(A & 1) == 1 ? cout << "Число не кратно 2." : cout << "Число кратно 2.";//проверяем кратность заданного числа
}
