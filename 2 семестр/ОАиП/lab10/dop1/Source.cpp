#include <iostream> 
#include <fstream> // Подключение заголовочного файла для работы с файлами
#include <vector> // Подключение заголовочного файла для работы с векторами
using namespace std; 

// Функция для генерации чисел и записи их в файл
void generateNumbers(int A, vector<int>& number, int index, ofstream& file) {
    // Если достигнут конечный индекс, записываем числа в файл
    if (index == A) {
        for (int i = 0; i < A; i++) {
            file << number[i]; // Записываем число в файл
        }
        file << endl; // Переход на новую строку
        return; 
    }

    // Рекурсивно вызываем функцию для генерации чисел
    for (int i = 0; i <= A; i++) {
        number[index] = i; // Устанавливаем значение числа в векторе
        generateNumbers(A, number, index + 1, file); // Рекурсивный вызов для следующего индекса
    }
}

int main() {
    setlocale(LC_ALL, "Russian"); 
    int A; 
    cout << "Введите A: "; 
    cin >> A; 

    ofstream file("numbers.txt"); 

    vector<int> number(A); // Создаем вектор для хранения чисел

    generateNumbers(A, number, 0, file); // Вызываем функцию для генерации чисел и записи их в файл

    file.close(); 

    cout << "Числа записаны в файл" << endl; 

    return 0; 
}
