#include <iostream>
#include <string>

using namespace std;

// Структура для хранения результатов сессии
struct SessionResults {
    int examAmount = 0; // Количество экзаменов
    string studentFio; // ФИО студента
    int* marks{}; // Указатель на массив оценок
};

// Функция для проверки успешности сессии студента
bool success(struct SessionResults* results);

// Функция для анализа успешности сессий всех студентов
float analyze(int amount, struct SessionResults* results);

int main() {
    setlocale(LC_CTYPE, "Russian"); 

    // Создание массива результатов сессии
    auto results = new SessionResults[3];

    // Заполнение данных о сессиях студентов
    int marks0[] = { 4, 3, 5 };
    results[0].studentFio = "Мирон Никита Витальевич";
    results[0].examAmount = 3;
    results[0].marks = new int[results[0].examAmount];
    copy(marks0, marks0 + results[0].examAmount, results[0].marks);

    int marks1[] = { 4, 5, 5 };
    results[1].studentFio = "Качинскас Вацловас Вацловавович";
    results[1].examAmount = 3;
    results[1].marks = new int[results[1].examAmount];
    copy(marks1, marks1 + results[1].examAmount, results[1].marks);

    int marks2[] = { 5, 2, 4 };
    results[2].studentFio = "Филипюк Илья Андреевич";
    results[2].examAmount = 3;
    results[2].marks = new int[results[2].examAmount];
    copy(marks2, marks2 + results[2].examAmount, results[2].marks);

    // Анализ успешности сессий студентов и вывод результатов
    cout << "Процент студентов,которые успешно сдали сессию: " << analyze(3, results) * 100 << "%" << endl;

    // Освобождение памяти
    for (int i = 0; i < 3; i++) {
        delete[] results[i].marks;
    }
    delete[] results;

    return 0;
}

// Функция для проверки успешности сессии студента
bool success(struct SessionResults* results) {
    for (int i = 0; i < results->examAmount; i++) {
        if (results->marks[i] < 4) {
            return false; // Сессия не успешна, если есть хотя бы одна оценка ниже 4
        }
    }
    return true; // Сессия успешна, если все оценки не ниже 4
}

// Функция для анализа успешности сессий всех студентов
float analyze(int amount, struct SessionResults* results) {
    int successCount = 0; // Счетчик успешных сессий

    for (int i = 0; i < amount; i++) {
        if (success(&results[i])) {
            successCount++; // Увеличение счетчика успешных сессий
        }
    }

    return (float)successCount / (float)amount; // Возвращение процента успешных сессий
}
