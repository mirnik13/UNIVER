using System;
using System.Collections.Generic;


public interface ICloneable
{
    
    bool DoClone();
}

// Перечисление для типов персонажей
public enum CharacterType
{
    Warrior, 
    Hunter,  
    Shaman,  
    Archer,  
    Psychic  
}


public struct AttackPower
{
    public int Value; 

    
    public AttackPower(int value)
    {
        Value = value; 
    }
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




    


public class Hunter : CharacterBase, ICloneable
{
    
    public override string Name => "Hunter";
    public override int Health => 80;
    public override bool DoClone()
    {
        return false; 
    }
    // Метод для получения силы атаки
    public AttackPower GetAttackPower()
    {
        return new AttackPower(15); 
    }
}

public class Shaman : CharacterBase, ICloneable
{
    
    public override string Name => "Shaman";
    public override int Health => 90;
    public override bool DoClone()
    {
        return true; 
    }

    // Метод для получения силы атаки
    public AttackPower GetAttackPower()
    {
        return new AttackPower(20); 
    }
}

public class Archer : CharacterBase, ICloneable
{
    
    public override string Name => "Archer";

    
    public override int Health => 70;

    
    public override bool DoClone()
    {
        return true; 
    }

    
    public AttackPower GetAttackPower()
    {
        return new AttackPower(18); 
    }
}

public class Psychic : CharacterBase, ICloneable
{
    
    public override string Name => "Psychic";

    
    public override int Health => 60;

    
    public override bool DoClone()
    {
        return false; 
    }

    
    public AttackPower GetAttackPower()
    {
        return new AttackPower(10); 
    }
}

// Класс-контейнер для хранения персонажей
public class Army
{
    
    private List<CharacterBase> characters = new List<CharacterBase>();

    
    public void AddCharacter(CharacterBase character)
    {
        if (character == null)
            throw new InvalidCharacterHealthException("Хп не может быть 0");

        if (character.Health < 0)
            throw new InvalidCharacterHealthException("Хп не может быть <0");
        characters.Add(character); 
    }

    public CharacterBase GetCharacterByName(string name)
    {
        var character = characters.Find(c => c.Name.Equals(name, StringComparison.OrdinalIgnoreCase));
        if (character == null)
            throw new CharacterNotFoundException($" Персонаж'{name}' не найдён");

        return character;
    }
    public void RemoveCharacter(CharacterBase character)
    {
        characters.Remove(character); 
    }

    public List<CharacterBase> GetCharacters()
    {
        return characters; 
    }
    
    public void SetCharacters(List<CharacterBase> newCharacters)
    {
        characters = newCharacters; 
    }
    public void SortCharactersByHealth()
    {
        characters.Sort((a, b) => b.Health.CompareTo(a.Health)); 
    }

    public void PrintCharacters()
    {
        foreach (var character in characters) 
        {
            Console.WriteLine(character.ToString()); 
        }
    }

    // Метод для подсчета общей силы атаки всех персонажей
    public int GetTotalAttackPower()
    {
        int totalAttackPower = 0; 


        foreach (var character in characters)
        {
            
            totalAttackPower += character switch
            {
                Warrior warrior => warrior.GetAttackPower().Value, 
                Hunter hunter => hunter.GetAttackPower().Value, 
                Shaman shaman => shaman.GetAttackPower().Value, 
                Archer archer => archer.GetAttackPower().Value, 
                Psychic psychic => psychic.GetAttackPower().Value, 

            };
        }

        return totalAttackPower; 
    }

    // Метод для нахождения самого сильного персонажа
    public CharacterBase GetStrongestCharacter()
    {
        CharacterBase strongest = null; 

        
        foreach (var character in characters)
        {
            
            if (strongest == null || character.Health > strongest.Health)
            {
                strongest = character; 
            }
        }

        return strongest; 
    }
}

// Управляющий класс-контроллер
public class ArmyController
{
    private Army army = new Army(); 

    
    public void AddCharacter(CharacterBase character)
    {
        army.AddCharacter(character); 
    }

    
    public void PrintArmy()
    {
        army.PrintCharacters(); 
    }

    
    public void PrintTotalAttackPower()
    {
        int totalAttackPower = army.GetTotalAttackPower(); 
        Console.WriteLine($"Total Attack Power: {totalAttackPower}"); 
    }

    public List<CharacterBase> GetCharacters()
{
    return army.GetCharacters();
}

    public void PrintStrongestCharacter()
    {
        var strongest = army.GetStrongestCharacter(); 
        Console.WriteLine($"Самый сильный персонаж: {strongest.Name} (Здоровье: {strongest.Health})");
    }


        public void SortCharactersByHealth()
        {
            army.SortCharactersByHealth(); 
        }
    

}

public class CharacterException : Exception
{
    public CharacterException(string message) : base(message) { }
}

public class InvalidCharacterHealthException : CharacterException
{
    public InvalidCharacterHealthException(string message) : base(message) { }
}

public class CharacterNotFoundException : CharacterException
{
    public CharacterNotFoundException(string message) : base(message) { }
}
