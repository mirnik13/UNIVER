#include <iostream> 
#include <vector> // Подключение заголовочного файла для работы с векторами
#include <algorithm> // Подключение заголовочного файла для работы с алгоритмами

using namespace std; // Использование пространства имен std

// Функция для вывода всех перестановок чисел в векторе
void printPermutations(vector<int>& nums) {
    do { // Используем do-while цикл, чтобы гарантировать хотя бы один вывод
        for (int num : nums) { // Перебираем все элементы вектора
            cout << num << ' '; // Выводим текущий элемент и пробел
        }
        cout << '\n'; // Переходим на новую строку после каждой перестановки
    } while (next_permutation(nums.begin(), nums.end())); // Генерируем следующую перестановку
}

int main() {
    setlocale(LC_ALL, "Russian");
    vector<int> nums = { 1, 3, 5, 7, 9 }; 
   cout <<"Всевозможные перестановки чисел: " , printPermutations(nums); // Вызов функции для вывода всех перестановок чисел
    return 0; 
}
