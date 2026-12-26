using System;

public class Student
{
    public string Name { get; set; }
    public string Surname { get; set; }
    public string Patronymic { get; set; }
    public int Group {  get; set; }
    public int Course { get; set; }

    public Student(string surname, string name, string patronymic, int group, int course) { 
        Name = name;
        Surname = surname;
        Patronymic = patronymic;
        Group = group;
        Course = course;
    }

    public override string ToString()
    {
        return $"ФИО студента: {Surname} {Name} {Patronymic}\nКурс: {Course}\nГруппа: {Group}";
    }
}

public class Program
{
    public static void Main(string[] args)
    {
        Student student = new Student("Иванов", "Иван", "Иванович", 1, 1);

        Console.WriteLine(student.ToString());
    }
}