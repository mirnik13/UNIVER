using System;

public partial class MyClass
{
    // Статическое поле 
    private static int objectCount = 0;


    private readonly int id;

    // Поле-константа, которое нельзя изменить
    private const string ConstantField = "Это константа";

    // Закрытые поля для хранения данных экземпляра
    private int propertyA; 
    private string propertyB; 
    private double propertyC;


    static MyClass()
    {
        Console.WriteLine("Статический конструктор вызван.");
    }


    private MyClass()
    {

        id = GenerateUniqueId();
    }


    public MyClass(int propertyA, string propertyB = "Default") : this()
    {

        this.propertyA = propertyA;
        this.propertyB = propertyB;


        objectCount++;
    }


    public MyClass(int propertyA, double propertyC) : this()
    {

        this.propertyA = propertyA;
        this.propertyC = propertyC;


        objectCount++;
    }

    // Свойства для доступа к закрытым полям


    public int PropertyA
    {
        get => propertyA; 
        set => propertyA = value; 
    }

    // Свойство для получения значения propertyB, с ограниченным доступом по set
    public string PropertyB
    {
        get => propertyB; 
        private set => propertyB = value; 
    }

    // Свойство для получения и установки значения propertyC
    public double PropertyC
    {
        get => propertyC; 
        set => propertyC = value; 
    }


    private int GenerateUniqueId()
    {

        return new Random().Next(1, 100000);
    }


    public static void PrintObjectCount()
    {
        Console.WriteLine($"Количество созданных объектов: {objectCount}");
    }

    // Переопределение метода Equals для сравнения объектов
    public override bool Equals(object obj)
    {

        if (obj is MyClass other)
            return this.id == other.id; 
        return false; 
    }

    // Переопределение метода GetHashCode для получения хэш-кода объекта
    public override int GetHashCode()
    {
        return id.GetHashCode(); 
    }


    public override string ToString()
    {
        return $"ID: {id}, PropertyA: {propertyA}, PropertyB: {propertyB}, PropertyC: {propertyC}";
    }


    public void ProcessValues(ref int refValue, out int outValue)
    {
        outValue = refValue * 2; 
        refValue += 10; 
    }
}
