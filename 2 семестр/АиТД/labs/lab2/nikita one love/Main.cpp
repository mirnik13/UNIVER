#include <iostream>
using namespace std;

void main() {
	int N;
	cout << "ENter N: " << endl;
	cin >> N;
	long long answer = log2(N);

	cout << "Answer: " << answer+1 << endl;
}