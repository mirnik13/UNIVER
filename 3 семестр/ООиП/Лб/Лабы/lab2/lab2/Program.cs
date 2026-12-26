using System;
using System.Linq;

class Program
{

    static void Main(string[] args)
    {
        // Создаем экземпляры класса MyClass с различными параметрами
        MyClass obj1 = new MyClass(5); 
        MyClass obj2 = new MyClass(10, "Hello"); 
        MyClass obj3 = new MyClass(15, 20.5); 


        Console.WriteLine(obj1);
        Console.WriteLine(obj2);
        Console.WriteLine(obj3);


        Console.WriteLine($"obj1 == obj2: {obj1.Equals(obj2)}");


        Console.WriteLine($"Тип obj1: {obj1.GetType()}");


        MyClass.PrintObjectCount();

        // Пример использования параметров ref и out
        int refParam = 5; 
        int outParam; 

        obj1.ProcessValues(ref refParam, out outParam);


        Console.WriteLine($"refParam: {refParam}, outParam: {outParam}");

        // Создание массива объектов SuperString с различными строками
        SuperString[] strings = {
            new SuperString("Hello World"),
            new SuperString("C#"), 
            new SuperString("HelloMiron"), 
            new SuperString("Nikita") 
        };

        
        int desiredLength = 12;

        var filteredByLength = strings.Where(s => s.GetLength() == desiredLength).ToList();
        Console.WriteLine("Строки длиной 12 символов:");
        
        foreach (var str in filteredByLength)
        {
            Console.WriteLine(str);
        }


        string searchWord = "Hello";
        
        var filteredByWord = strings.Where(s => s.ToString().Contains(searchWord)).ToList();
        Console.WriteLine($"\nСтроки, содержащие слово '{searchWord}':");
        
        foreach (var str in filteredByWord)
        {
            Console.WriteLine(str);
        }

        
        var anonymousType = new
        {
            PropertyA = 100, 
            PropertyB = "Анонимная строка", 
            PropertyC = 3.14 
        };


        Console.WriteLine($"Анонимный тип: PropertyA: {anonymousType.PropertyA}, PropertyB: {anonymousType.PropertyB}, PropertyC: {anonymousType.PropertyC}");
    }
}
