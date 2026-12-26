using System;

public class Person
{
    private int _age;
    public int Age {
        get => _age;
        set {
            if (value > 0) _age = value;
            else throw new ArgumentException("Возраст не может быть отрицательным или равным нулю");
        }
    }
    public string Name { get; set; }
    public Person(string name, int age) {
        Name = name;
        Age = age;
    }
    
    public bool isAdult()
    {
        if (_age >= 18)
            return true;
        return false;
    }

    public override string ToString()
    {
        if(isAdult())
            return $"{Name} - взрослый человек";
        return $"{Name} - ребенок";

    }
}


class Program
{
    static void Main(string[] args)
    {
        Person person = new Person("Polina", 19);
        Console.WriteLine(person.ToString());
    }
}