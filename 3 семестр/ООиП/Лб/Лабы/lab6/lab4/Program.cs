using System.Diagnostics;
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


        static void Main(string[] args)
        {
            Army army = new Army();

            try
            {
                army.AddCharacter(null); 
            }
            catch (InvalidCharacterHealthException ex)
            {
                Console.WriteLine($"Ошибка: {ex.Message}");
            }

            try
            {

                var warrior = new Warrior();
                army.AddCharacter(warrior); 
            }
            catch (InvalidCharacterHealthException ex)
            {
                Console.WriteLine($"Ошибка: {ex.Message}");
            }

            try
            {
                // Пример получения несуществующего персонажа
                army.GetCharacterByName("Barabashka"); // Исключение 3
            }
            catch (CharacterNotFoundException ex)
            {
                Console.WriteLine($"Ошибка: {ex.Message}");
            }

            
            try
            {
                
                throw new Exception("Общее исключение.");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Универсальный обработчик: {ex.Message}");
            }
            finally
            {
                Console.WriteLine("Завершение обработки исключений.");
            }

            // Используем Assert
            int[] values = null;
            Debug.Assert(values != null, "Values array cannot be null");
        }

        Console.WriteLine("Персонажи:");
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
