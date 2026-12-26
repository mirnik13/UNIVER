public class Program
{
    public static void Main(string[] args)
    {
        //массив персонажей
        CharacterBase[] characters = new CharacterBase[]
        {
            new Warrior(), 
            new Hunter(),  
            new Shaman(),  
            new Archer(),  
            new Psychic()  
        };

        
        Printer printer = new Printer();

        // Проходим по каждому персонажу в массиве и печатаем информацию
        foreach (var character in characters)
        {
            printer.IAmPrinting(character);
            Console.WriteLine($"{character.Name} имеет здоровье: {character.Health}");
            Console.WriteLine($"{character.Name} может клонироваться: {character.DoClone()}");
        }

        
        foreach (var character in characters)
        {
            
            if (character is ICloneable cloneable)
            {
                
                Console.WriteLine($"{character.Name} может клонироваться: {cloneable.DoClone()}");

            }
        }
    }
}
