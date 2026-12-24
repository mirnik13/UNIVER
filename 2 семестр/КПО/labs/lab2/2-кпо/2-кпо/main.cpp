#include <iostream>
#include <limits.h>
#include <float.h>

using namespace std;
int last(int x, int y) { return x - y; };
int(*f) (int, int);

int main()
{
	setlocale(LC_CTYPE, "Russian");

	//объ€вление
	int n = 18, X = 9 + n, Y = 10 + n, Z = 11 + n;
	float S = 19.0;



	//4
	// bool(1 байт)
	bool tr = true;
	bool fal = false;
	//tr = 01; fal = 00;



	//5,6
	//char(1 байт)
	char let_eng = 'i';
	char let_ru = 'и';
	//eng = 69; ru = e8;



	//7,8
	// wchar_t(2 байта)
	wchar_t let_w_eng = L'm';
	wchar_t let_w_ru = L'м';
	//eng = 6d00; ru =  3c04;



	//9
	// short (2 байта)
	short n_s_p = X; // DEC(27) -> HEX(1b)
	short n_s_m = -X; // DEC(-27) ->BIN(1000000000011011)->BIN(1111111111100101) -> HEX(e5 ff)



	//10
	short min_s = 0x8000;
	short max_s = 0x7fff;
	//max_s = 32767, HEX(8000) ; min_s = -32768, HEX(7FFF)




	//11
	unsigned short min = 0x0;
	unsigned short max = 0xffff;
	//max = 65535, HEX(ffff); min = 0, HEX(0) 



	//12
	// int (4 байта)
	int n_int_p = Y;
	int n_int_m = -Y;
	// DEC(-28) -> BIN(11100) -> BIN(10000000000000000000000000011100)->BIN(11111111111111111111111111100100) -> HEX(e4 ff ff ff) ; 
	// DEC(28) -> HEX(19)



	//13
	int min_i = 0x80000001; //DEC(-2147483647) -> HEX(80000001)
	int max_i = 0x7fffffff; //DEC(2147483647) -> HEX(7fffffff)



	//14(4 байта)
	unsigned int min_u_i = 0x0; //HEX(0)
	unsigned int max_u_i = 0xffffffff; //DEC(4294967295) -> HEX(ffffffff)



	//15
	// long(unsigned long) (4 байт)
	long n_long = Z; // DEC(29) -> HEX(1D)
	long n_long_m = -Z; // DEC(-29) -> BIN(100000000000000000000001100011) -> BIN(1111111111111111111111100011) -> HEX(e3 ff ff ff)



	//16
	long min_l = 0x80000001; //DEC(-2147483647) -> HEX(80000001)
	long max_l = 0x7fffffff; //DEC(2147483647) -> HEX(7fffffff)



	//17
	unsigned long min_u_l = 0x0; // HEX(0)
	unsigned long max_u_l = 0xffffffff; //DEC(4294967295) -> HEX(ffffffff)



	//18(4 байта)
	float n_f_p = S; //10011,000 
	//1.0011000   0 10000011 0011000  4 1 9 8    
	
	float n_f_m = -S; //10011,000   1.0011000  1 10000011 00 11 00  c 1 9 8

	
	char c01 = 'c';
	wchar_t wc01 = L'c';
	short s01 = 18;
	int i01 = 180;
	float f01 = 18.1;
	double d01 = 18.0001;

	float q1 = S / 0; // #INF
	cout << "q1 - " << q1 << endl;
	float q2 = -S / 0; // -#INF
	cout << "q2 - " << q2 << endl;
	double q3 = sqrt(-19.0); // -#IND
	cout << "q3 - " << q3 << endl;

	char* nm = &c01; //d7 fb 6f 00
	wchar_t* nik = &wc01; //c8 fb 6f 00
	short* nk = &s01; // bc fb 6f 00
	int* mi = &i01; //b0 fb 6f 00
	float* mir = &f01; //a4 fb 6f 00
	double* dk = &d01;//94 fb 6f 00



	char* kn1 = nm + 3; // da fb 6f 00
	wchar_t* lcm1 = nik + 3; //ce fb 6f 00
	short* pu1 = nk + 3; //4e fd fd 00
	int* ma1 = mi + 3; //  48 fd fd 00
	float* la1 = mir + 3; // 3c fd fd 00
	double* ky1 = dk + 3; // 38 fd fd 00
	
	













	f = last;
	//&f(адрес) = c7 11 f1 00 ; f(знач) = e9 94 13 00
	int n21 = f(17, 13);

	cout << n21;
	return 0;

}
