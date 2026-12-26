using System;

public class Car
{
    public int A;
    public string B;
    public bool C;

    public Car(int a, string b, bool c)
    {
        A = a; B = b; C = c;
    }

    public Car()
    {
        A = 0;
        B = "";
        C = false;
    }

    public void Drive()
    {
        Console.WriteLine("Машина поехала");
    }
}

class Program
{
    public static void Main(string[] args)
    {
        Car car = new Car();
        car.Drive();
    }
}