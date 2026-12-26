#include <iostream>

#include <TCHAR.H>

using namespace std;

int _tmain(int argc, _TCHAR* argv[])
{
  setlocale(LC_ALL, "russian");

  for (auto c : "NikitaMironÍèêèòàÌèğîí2006") {
    cout << static_cast<int>(static_cast<unsigned char>(c)) << "\n";
  }


  return 0;
}