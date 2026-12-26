using System;

public class Rectangle
{
    public int width; public int height;
    public Rectangle(int width, int height)
    {
        if(width <= 0 || height <= 0)
        {
            throw new ArgumentException("Стороны прямоугольника не могут быть отрицательными или равными 0");
        }
        this.width = width;
        this.height = height;
    }
    public int getArea()
    {
        return width * height;
    }
    public int getPerimetr()
    {
        return 2 * (width + height);
    }
}

public class Program
{
    public static void Main(string[] args)
    {
        Rectangle rectangle = new Rectangle(3, 4);
        Console.WriteLine($"Площадь прямоугольника: {rectangle.getArea()}");
        Console.WriteLine($"Периметр прямоугольника: {rectangle.getPerimetr()}");

    }
}