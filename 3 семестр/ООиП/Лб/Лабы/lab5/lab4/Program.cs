using System.Reflection;

public class Program
{
    public static void Main(string[] args)
    {
        ArmyController controller = new ArmyController();

        // Создаем персонажей и добавляем их в армию
        controller.AddCharacter(new Warrior());
        controller.AddCharacter(new Hunter());
        controller.AddCharacter(new Shaman());
        controller.AddCharacter(new Archer());
        controller.AddCharacter(new Psychic());

        
        Console.WriteLine("Army Characters:");
        controller.PrintArmy();

        
        controller.PrintTotalAttackPower();

        
        controller.PrintStrongestCharacter();

        
        controller.SortCharactersByHealth();
        Console.WriteLine("\nСортировка по здоровью:");
        controller.PrintArmy();

        Console.WriteLine("\nВозможность к клонированию:");
        foreach (var character in controller.GetCharacters())
        {
            Console.WriteLine($"{character.Name} могут клонироваться: {character.DoClone()}");
        }
    }
}
