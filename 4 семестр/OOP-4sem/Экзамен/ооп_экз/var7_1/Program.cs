using System;

public class Employee
{
    public string Name { get; set; }
    public string JobTitle { get; set; }
    public int Salary { get; set; }

    public Employee(string name, string jobTitle, int salary)
    {
        Name = name;
        JobTitle = jobTitle;
        Salary = salary;
    }

    public void PrintInfo()
    {
        Console.WriteLine($"Имя работника: {Name}\nДолжность: {JobTitle}\nЗаработная плата: {Salary} рублей в месяц");
    }
}

class Program
{
    public static void Main(string[] args)
    {
        Employee employee = new Employee("Иванов Иван Иванович", "Кассир", 2500);
        employee.PrintInfo();
    }
}