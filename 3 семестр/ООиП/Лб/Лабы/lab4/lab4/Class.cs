using System;


public interface ICloneable
{

    bool DoClone();
}

// Абстрактный класс, представляющий базовый тип персонажа
public abstract class CharacterBase
{

    public abstract string Name { get; }


    public abstract int Health { get; }


    public abstract bool DoClone();


    public override string ToString()
    {
        return $"{Name} (Health: {Health})"; 
    }
}


public sealed class Warrior : CharacterBase, ICloneable
{
    
    public override string Name => "Warrior";


    public override int Health => 100;

     bool ICloneable.DoClone()
    {  return false ; }
    public override bool DoClone()
    {
        return true; 
    }


        
}


public class Hunter : CharacterBase, ICloneable
{

    public override string Name => "Hunter";

    public override int Health => 80;

    bool ICloneable.DoClone()
    { return false; }
    public override bool DoClone()
    {
        return false; 
    }
}


public class Shaman : CharacterBase, ICloneable
{
    
    public override string Name => "Shaman";

    bool ICloneable.DoClone()
    { return false; }
    public override int Health => 90;

    
    public override bool DoClone()
    {
        return true; 
    }
}


public class Archer : CharacterBase, ICloneable
{
    
    public override string Name => "Archer";

    
    public override int Health => 70;

    bool ICloneable.DoClone()
    { return false; }
    public override bool DoClone()
    {
        return true; 
    }
}


public class Psychic : CharacterBase, ICloneable
{
    
    public override string Name => "Psychic";
    bool ICloneable.DoClone()
    { return false; }

    public override int Health => 60;

    
    public override bool DoClone()
    {
        return false; 
    }
}


public class Printer
{
    // Полиморфный метод для вывода информации о персонаже
    public void IAmPrinting(CharacterBase character)
    {
        Console.WriteLine(character.ToString()); 
    }
}

































//class Base<T> { }
//class Derived : Base<int> { }
