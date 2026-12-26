using System;
using System.Collections.Generic;
using System.IO;


public interface ICollectionOperations<T>
{
    void Add(T item);
    void Remove(T item);
    T Find(Predicate<T> predicate);
    void Print();
    void SaveToFile(string filePath);
    void LoadFromFile(string filePath);
}


public class CollectionType<T> : ICollectionOperations<T> where T : CharacterBase
{
    private List<T> _items = new List<T>();

    public void Add(T item)
    {
        try
        {
            if (item == null)
                throw new ArgumentNullException(nameof(item), "Элемент не может быть null");
            _items.Add(item);
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Не получилось добавить: {ex.Message}");
        }
    }

    public void Remove(T item)
    {
        try
        {
            if (!_items.Remove(item))
                Console.WriteLine("Элемент не найден");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Не получилось удалить: {ex.Message}");
        }
    }

    public T Find(Predicate<T> predicate)
    {
        return _items.Find(predicate);
    }

    public void Print()
    {
        foreach (var item in _items)
        {
            Console.WriteLine(item);
        }
    }

    public void SaveToFile(string filePath)
    {
        try
        {
            File.WriteAllLines(filePath, _items.ConvertAll(item => item.ToString()));
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Не получилось сохранить: {ex.Message}");
        }
    }

    public void LoadFromFile(string filePath)
    {

        var lines = File.ReadAllLines(filePath);
        foreach (var line in lines)
        {
            var parts = line.Split(',');
            string type = parts[0];


            T obj = type switch
            {
                "Warrior" => (T)(CharacterBase)new Warrior(line),
                "Hunter" => (T)(CharacterBase)new Hunter(line),
            };

            _items.Add(obj);
        }

    }
}



public abstract class CharacterBase
{
    public abstract string Name { get; }
    public abstract int Health { get; }
    public abstract bool DoClone();

    public override string ToString()
    {
        return $"{Name},{Health}";
    }
}


public class Warrior : CharacterBase
{
    public override string Name => "Warrior";
    public override int Health => 100;
    public override bool DoClone() => true;


    public Warrior(string csv)
    {
        var parts = csv.Split(',');
        if (parts.Length != 2 || parts[0] != "Warrior")
            throw new InvalidDataException("Некорректный формат строки для Warrior");


        if (!int.TryParse(parts[1], out int health))
            throw new InvalidDataException("Некорректное значение здоровья для Warrior");
    }

    public Warrior() { } 
}

public class Hunter : CharacterBase
{
    public override string Name => "Hunter";
    public override int Health => 80;
    public override bool DoClone() => false;

    public Hunter(string csv)
    {
        var parts = csv.Split(',');
        if (parts.Length != 2 || parts[0] != "Hunter")
            throw new InvalidDataException("Некорректный формат строки для Hunter");

        if (!int.TryParse(parts[1], out int health))
            throw new InvalidDataException("Некорректное значение здоровья для Hunter");
    }

    public Hunter() { } 
}


class Program
{
    static void Main()
    {

        var characterCollection = new CollectionType<CharacterBase>();


        characterCollection.Add(new Warrior());
        characterCollection.Add(new Hunter());

        Console.WriteLine("Персонажи в коллекции:");
        characterCollection.Print();


        string filePath = "characters.txt";
        characterCollection.SaveToFile(filePath);


        var loadedCollection = new CollectionType<CharacterBase>();
        loadedCollection.LoadFromFile(filePath);

        Console.WriteLine("\nПерсонажи из файла:");
        loadedCollection.Print();
    }
}
