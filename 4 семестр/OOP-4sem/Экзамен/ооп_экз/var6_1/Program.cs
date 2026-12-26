using System;

public class Circle
{
    private double _radius;
    public double Radius
    {
        get => _radius;
        set
        {
            if (value < 0)
                throw new ArgumentException("Радиус не может быть отрицательным");
            _radius = value;
        } 
    }
    public Circle(double radius) {
        Radius = radius;
    }

    public double GetLength()
    {
        return 2 * Math.PI * _radius;
    }

    public double GetArea()
    {
        return Math.PI * Math.Pow(_radius, 2);
    }

    public override string ToString()
    {
        return "Окружность с радиусом " + _radius + " имеет длину, равную: " + GetLength() + " и площадь, равную: " + GetArea();
    }

}


class Program
{
    public static void Main(string[] args)
    {
        Circle circle = new Circle(2);
        Console.WriteLine(circle.ToString());
    }
}

