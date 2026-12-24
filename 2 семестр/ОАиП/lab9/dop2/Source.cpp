
#include <iostream>
#include <string>
#include <Windows.h>

using namespace std;

// Структура, представляющая информацию о студенте
struct Student {
    string surname; // Фамилия
    string name; // Имя
    string patronymic; // Отчество
    int year_of_birth; // Год рождения
    int course; // Курс
    int group_number; // Номер группы
    int grades[5]; // Оценки за пять предметов
    Student* prev; // Указатель на предыдущего студента в списке
    Student* next; // Указатель на следующего студента в списке
};

// Функция для создания нового узла списка студентов
Student* create_node(string surname, string name, string patronymic, int year_of_birth, int course, int group_number, int grades[]) {
    Student* node = new Student;
    // Заполнение полей структуры данными
    node->surname = surname;
    node->name = name;
    node->patronymic = patronymic;
    node->year_of_birth = year_of_birth;
    node->course = course;
    node->group_number = group_number;
    for (int i = 0; i < 5; i++) {
        node->grades[i] = grades[i];
    }
    node->prev = NULL;
    node->next = NULL;
    return node;
}

// Функция для добавления узла в конец списка
void add_node(Student** head, Student** tail, Student* node) {
    if (*head == NULL) {
        *head = node;
        *tail = node;
    }
    else {
        (*tail)->next = node;
        node->prev = *tail;
        *tail = node;
    }
}

// Функция для удаления узла из списка
void remove_node(Student** head, Student** tail, Student* node) {
    if (*head == node) {
        *head = node->next;
    }
    if (*tail == node) {
        *tail = node->prev;
    }
    if (node->prev != NULL) {
        node->prev->next = node->next;
    }
    if (node->next != NULL) {
        node->next->prev = node->prev;
    }
    delete node;
}

// Функция для сортировки списка студентов методом слияния
void merge_sort(Student** head, Student** tail) {
    // Базовый случай: список пуст или содержит только один элемент
    if (*head == NULL || *head == *tail) {
        return;
    }
    // Нахождение середины списка
    Student* mid = *head;
    Student* temp = *head;
    while (temp != *tail && temp->next != *tail) {
        mid = mid->next;
        temp = temp->next->next;
    }
    // Разделение списка на две части
    Student* head1 = *head;
    Student* tail1 = mid;
    Student* head2 = mid->next;
    Student* tail2 = *tail;
    tail1->next = NULL;
    tail2->prev = NULL;
    // Рекурсивная сортировка каждой половины списка
    merge_sort(&head1, &tail1);
    merge_sort(&head2, &tail2);
    // Слияние отсортированных половин
    Student* new_head = NULL;
    Student* new_tail = NULL;
    while (head1 != NULL && head2 != NULL) {
        // Выбор более маленького элемента из двух списков
        if (head1->course < head2->course || (head1->course == head2->course && head1->surname < head2->surname)) {
            if (new_tail == NULL) {
                new_head = head1;
                new_tail = head1;
            }
            else {
                new_tail->next = head1;
                head1->prev = new_tail;
                new_tail = head1;
            }
            head1 = head1->next;
        }
        else {
            if (new_tail == NULL) {
                new_head = head2;
                new_tail = head2;
            }
            else {
                new_tail->next = head2;
                head2->prev = new_tail;
                new_tail = head2;
            }
            head2 = head2->next;
        }
    }
    // Обработка оставшихся элементов в списках
    if (head1 != NULL) {
        if (new_tail == NULL) {
            new_head = head1;
            new_tail = tail1;
        }
        else {
            new_tail->next = head1;
            head1->prev = new_tail;
            new_tail = tail1;
        }
    }
    if (head2 != NULL) {
        if (new_tail == NULL) {
            new_head = head2;
            new_tail = tail2;
        }
        else {
            new_tail->next = head2;
            head2->prev = new_tail;
            new_tail = tail2;
        }
    }
    // Обновление указателей на начало и конец списка
    *head = new_head;
    *tail = new_tail;
}

// Функция для вычисления средних баллов по группам
void calculate_average_scores(Student* head) {
    int count[5] = { 0 };
    int total[5] =

    { 0 };
    // Обход списка студентов
    while (head != NULL) {
        // Обработка оценок каждого студента
        for (int i = 0; i < 5; i++) {
            total[i] += head->grades[i];
        }
        count[head->group_number - 1]++;
        head = head->next;
    }
    // Вывод средних баллов для каждой группы
    for (int i = 0; i < 5; i++) {
        if (count[i] > 0) {
            float average_score = (float)total[i] / count[i];
            cout << "Средний балл группы " << i + 1 << " по предмету: " << average_score << endl;
        }
    }
}

// Функция для поиска самого молодого и старшего студентов
void find_extreme_students(Student* head) {
    int max_year_of_birth = INT_MIN;
    int min_year_of_birth = INT_MAX;
    Student* oldest_student = NULL;
    Student* youngest_student = NULL;
    // Обход списка студентов
    while (head != NULL) {
        // Поиск старшего студента
        if (head->year_of_birth > max_year_of_birth) {
            max_year_of_birth = head->year_of_birth;
            oldest_student = head;
        }
        // Поиск самого молодого студента
        if (head->year_of_birth < min_year_of_birth) {
            min_year_of_birth = head->year_of_birth;
            youngest_student = head;
        }
        head = head->next;
    }
    // Вывод информации о самом молодом и старшем студентах
    cout << "Самый младший студент: " << "Фамилия: " << oldest_student->surname << ", Имя: " << oldest_student->name << ", Отчество: " << oldest_student->patronymic << ", Год рождения: " << oldest_student->year_of_birth << endl;
    cout << "Самый старший студент: " << "Фамилия: " << youngest_student->surname << ", Имя: " << youngest_student->name << ", Отчество: " << youngest_student->patronymic << ", Год рождения: " << youngest_student->year_of_birth << endl;
}

// Функция для поиска лучших студентов по каждой группе
void find_best_students(Student* head) {
    float max_average_score[5] = { 0 };
    Student* best_student[5] = { NULL };
    // Обход списка студентов
    while (head != NULL) {
        float average_score = 0;
        int count = 0;
        // Вычисление среднего балла для каждого студента
        for (int i = 0; i < 5; i++) {
            average_score += head->grades[i];
            count++;
        }
        average_score /= count;
        // Обновление информации о лучшем студенте по каждой группе
        if (average_score > max_average_score[head->group_number - 1]) {
            max_average_score[head->group_number - 1] = average_score;
            best_student[head->group_number - 1] = head;
        }
        head = head->next;
    }
    // Вывод информации о лучших студентах по каждой группе
    for (int i = 0; i < 5; i++) {
        if (best_student[i] != NULL) {
            cout << "Лучший студент группы " << i + 1 << ": " << "Фамилия: " << best_student[i]->surname << ", Имя: " << best_student[i]->name << ", Отчество: " << best_student[i]->patronymic << endl;
        }
    }
}

// Основная функция программы
int main() {
    setlocale(LC_ALL, "rus");
    SetConsoleOutputCP(1251);
    SetConsoleCP(1251);

    Student* head = NULL;
    Student* tail = NULL;

    int size = 0;
    cout << "Сколько студентов хотите добавить?" << endl;
    cin >> size;

    string surname;
    string name;
    string patronymic;
    int year_of_birth;
    int course;
    int group_number;
    int grades[5];

    // Ввод данных о студентах
    for (int i = 0; i < size; i++) {
        cin.ignore();
        cout << "Введите фамилию" << endl;
        getline(cin, surname);
        cout << "Введите имя" << endl;
        getline(cin, name);
        cout << "Введите отчество" << endl;
        getline(cin, patronymic);
        cout << "Введите год рождения" << endl;
        cin >> year_of_birth;
        cout << "Введите курс" << endl;
        cin >> course;


        cout << "Введите номер группы" << endl;
        cin >> group_number;
        cout << "Введите оценки" << endl;
        for (int j = 0; j < 5; j++) {
            cin >> grades[j];
        }
        // Создание нового узла и добавление его в список
        Student* ptr = create_node(surname, name, patronymic, year_of_birth, course, group_number, grades);
        add_node(&head, &tail, ptr);
    }

    // Сортировка списка студентов
    merge_sort(&head, &tail);

    // Вычисление средних баллов по группам и вывод результатов
    calculate_average_scores(head);

    // Поиск самого молодого и старшего студентов и вывод результатов
    find_extreme_students(head);

    // Поиск лучших студентов по каждой группе и вывод результатов
    find_best_students(head);

    // Освобождение памяти, выделенной для списка студентов
    while (head != NULL) {
        Student* temp = head;
        head = head->next;
        delete temp;
    }
    return 0;
}
