#include <iostream>
#include <string>

using namespace std;

typedef string FIO;
typedef unsigned short Age;
typedef string Gender;
typedef string Specialty;
typedef unsigned short Course;
typedef string Group;
typedef double AverageScore;

struct Student {
    FIO fio;
    Age age;
    Gender gender;
    Specialty specialty;
    Course course;
    Group group;
    AverageScore averageScore;
};

bool operator > (Student s1, Student s2)
{
    return (s1.averageScore > s2.averageScore);
}

bool operator < (Student s1, Student s2)
{
    return (s1.averageScore < s2.averageScore);
}

int main()
{
    setlocale(LC_ALL, "Russian");
    Student s1 = { "Иванов Иван Иванович", 20, "мужской", "Информатика", 2, "ИТ-202", 4.5 };
    Student s2 = { "Петров Петр Петрович", 21, "мужской", "Математика", 3, "МТ-303", 4.7 };
    if (s1 < s2) { cout << "Первый студент имеет меньший средний балл\n"; }
    else { cout << "Второй студент имеет больший или равный средний балл\n"; }
    if (s1 > s2) { cout << "Средний балл первого студента больше, чем у второго\n"; }
    else { cout << "Средний балл второго студента больше или равен среднему баллу первого\n"; }
    return 0;
}
