using System;

public class Product
{
    public string Title { get; set; }
    public double Price { get; set; }

    public Product(string title, double price)
    {
        Title = title;
        Price = price;
    }
    
    public double ApplyDiscount(double percent)
    {
        if(percent < 0 ||  percent > 100)
        {
            throw new ArgumentException("Процент скидки может быть только в пределах от 0 до 100");
        }
        return Price -= Price * (percent / 100);
    }

}

public class Program
{
    public static void Main(string[] args)
    {
        Product product = new Product("Ноутбук", 2700);
        Console.WriteLine($"Со скидкой 10% ноутбук стоит {product.ApplyDiscount(10)}");
    }
}