#include "stdafx.h"

int main() {

	SetConsoleCP(1251);
	SetConsoleOutputCP(1251);

	int a = 1, menu1(), menu2();

	int Months[12] = { 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31 };

	do {
		
		menu1();
		char n;
		cin >> n;
		cout << "\n";
		
		while ('2' < n || n < '1') {
			cout << "Вы ввели некорректный номер.\n";
			cout << "Выберите существующий вариант выполнения программы\n";
			menu2();
			cin >> n;
			cout << "\n";
		}
		system("cls");
		

		switch (n) {

		case '1': {
			cout << "Введите дату(в формате ДДММГГГГ)\n";
			static char data[chislo];
			cin >> data;
			 
			for (int i = 0; i < 8; i++) {

				if (data[i] > '9' || data[i] < '0') {

					cout << "Вы некорректно ввели дату!\n";
					cout << "Введите дату(в формате ДДММГГГГ)\n";
					cin >> data;
				}
			}
			system("cls");
			int dol;
			 
			int mes = (data[2] - '0') * 10 + data[3] - '0';
			 
			int den = (data[0] - '0') * 10 + data[1] - '0';
			

			int god = (data[4] - '0') * 1000 + (data[5] - '0') * 100 + (data[6] - '0') * 10 + data[7] - '0';
			bool cel = Checking(god);
			while (cel == 0 && mes == 2 && den > 28) {

				cout << "Вы некорректно ввели дату!\n";
				cout << "Введите дату(в формате ДДММГГГГ)\n";
				cin >> data;

				
				mes = (data[2] - '0') * 10 + data[3] - '0';
				
				den = (data[0] - '0') * 10 + data[1] - '0';
				god = (data[4] - '0') * 1000 + (data[5] - '0') * 100 + (data[6] - '0') * 10 + data[7] - '0';
			}
			while (data[0] > '3' || data[0] < '0' || mes > 12 || mes < 1 || den < 1 || den > 31) {


				cout << "Вы некорректно ввели дату!\n";
				cout << "Введите дату(в формате ДДММГГГГ)\n";
				cin >> data;
				
				mes = (data[2] - '0') * 10 + data[3] - '0';
				
				den = (data[0] - '0') * 10 + data[1] - '0';
				god = (data[4] - '0') * 1000 + (data[5] - '0') * 100 + (data[6] - '0') * 10 + data[7] - '0';

			}
			
			god = (data[4] - '0') * 1000 + (data[5] - '0') * 100 + (data[6] - '0') * 10 + data[7] - '0';

			
			cout << "Введите дату рождения(в формате ДДММГГГГ)\n";
			static char birth[chislo];
			cin >> birth;
			system("cls");
			
			for (int i = 0; i < 8; i++) {

				if (birth[i] > '9' || birth[i] < '0') {

					cout << "Вы некорректно ввели дату!!\n";
					cout << "Введите дату рождения(в формате ДДММГГГГ)\n";
					cin >> birth;
				}
			}
			system("cls");
			
			int mesbirth = (birth[2] - '0') * 10 + birth[3] - '0';
			
			int denbirth = (birth[0] - '0') * 10 + birth[1] - '0';
			

			int godbirth = (birth[4] - '0') * 1000 + (birth[5] - '0') * 100 + (birth[6] - '0') * 10 + birth[7] - '0';
			bool cell = Checking(godbirth);
			while (cel == 0 && mesbirth == 2 && denbirth > 28) {

				cout << "Вы некорректно ввели дату!!\n";
				cout << "Введите дату(в формате ДДММГГГГ)\n";
				cin >> data;
				
				mes = (data[2] - '0') * 10 + data[3] - '0';
				
				den = (data[0] - '0') * 10 + data[1] - '0';
				godbirth = (birth[4] - '0') * 1000 + (birth[5] - '0') * 100 + (birth[6] - '0') * 10 + birth[7] - '0';
			}
			while (birth[0] > '3' || birth[1] < '0' || mesbirth > 12 || mesbirth < 1 || denbirth < 1 || denbirth > 31) {

				cout << "Вы некорректно ввели дату!!\n";
				cout << "Введите дату рождения(в формате ДДММГГГГ)\n";
				cin >> birth;
				
				mesbirth = (birth[2] - '0') * 10 + birth[3] - '0';
				
				denbirth = (birth[0] - '0') * 10 + birth[1] - '0';
				godbirth = (birth[4] - '0') * 1000 + (birth[5] - '0') * 100 + (birth[6] - '0') * 10 + birth[7] - '0';
			}
			
			godbirth = (birth[4] - '0') * 1000 + (birth[5] - '0') * 100 + (birth[6] - '0') * 10 + birth[7] - '0';

			

			cout << "Ваша введённая дата: " << den << ":" << mes << ":" << god << "\n";
			cout << "Ваш день рождения: " << denbirth << ":" << mesbirth << ":" << godbirth << "\n";
			cel = 0;
			
			if (Checking(god) == 1) {
				cout << "Данный год является високосным \n";
			}
			else {
				cout << "Данный год не является високосным \n";
			}
			
			int quantity(int x, int y, int z);
			cout << "Введённый Вами день является " << quantity(mes, den, Checking(god)) << " в году\n";

			

			if (quantity(mes, den, Checking(god)) < quantity(mesbirth, denbirth, Checking(god))) {

				int daycout = quantity(mes, den, Checking(god));
				int daybirths = quantity(mesbirth, denbirth, Checking(god));
				int colvoday = daybirths - daycout;
				cout << "До ближайшего Вашего дня рождения " << colvoday << " дня(ей)\n";
			}
			else if (quantity(mes, den, Checking(god)) == quantity(mesbirth, denbirth, Checking(god))) {
				cout << " С днём рождения!! \n";

			}

			else {

				int daycout = quantity(mes, den, Checking(god));
				int jatgod = god + 1;
				int daybirths = quantity(mesbirth, denbirth, Checking(jatgod));
				int daygod = 365 + Checking(god);
				int daydop = daygod - daycout;
				int colvoday = daybirths + daydop;
				cout << "До ближайшего Вашего дня рождения " << colvoday << " дня(ей)\n";
			}

			day_prog(Checking(god));
			nameMounth(mes, Months);

		}

				

		case '2': {

			cout << "Конец:) \n";

			return 0;
		}
		}
	} while (a != 0);
	return 0;
}


int menu1() {
	using namespace std;
	cout << "выберите вариант выполнения программы: \n";
	cout << "1 - Информация о введённой Вами дате \n";
	cout << "2 - Выход из программы \n";
	cout << "\n";
	cout << "Вариант выполнения программы: ";
	return 0;
};


int menu2() {
	int menu1();
	using namespace std;

	cout << "Вы ввели некорректный вариант выполнения\n";
	menu1();
	return 0;
};


