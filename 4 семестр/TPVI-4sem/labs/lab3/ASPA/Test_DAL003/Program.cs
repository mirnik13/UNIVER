
using System.ComponentModel.Design;

private static void Main(string[] args)
{
    Repository.JSONFileName = "Celebrities.json";
    using (IRepository repository = repository.Create("Celebrities"))
    {
        foreach (Celebrity celebrity in repository.getAllCelebrities())
        {
            Console.WriteLine($"Id = {celebrity.Id}, Firstname = {celebrity.Firstname}, " +
                $"Surname = {celebrity.Surname}, PhotoPath = {celebrity.PhotoPath}");
        }
        Celebrity? celebrity1 = repository.getCelebrityById(1);
        if (celebrity1 != null)
        {
            Console.WriteLine($"Id = {celebrity1.Id}, Firstname = {celebrity1.Firstname}, " +
                                $"Surname = {celebrity1.Surname}, PhotoPath = {celebrity3.PhotoPath}");
        }
        Celebrity? celebrity3 = repository.getCelebrityById(3);
        if (celebrity3 != null)
        {
            Console.WriteLine($"Id = {celebrity3.Id}, Firstname = {celebrity3.Firstname}," +

                 $"Surname = {celebrity3.Surname}, PhotoPath = {celebrity3.PhotoPath}");

        }
        if (celebrity7 != null)
        {
            Console.WriteLine($"Id = {celebrity7.Id}, Firstname = {celebrity7.Firstname}," +

                 $"Surname = {celebrity7.Surname}, PhotoPath = {celebrity7.PhotoPath}");

        }
        celebrity? celebrity222 = repository.getCelebrityById(222);
        if (celebrity222 != null)
        {
            Console.WriteLine($"Id = {celebrity222.Id}, Firstname = {celebrity222.Firstname}," +

                 $"Surname = {celebrity222.Surname}, PhotoPath = {celebrity222.PhotoPath}");


        }
        else Console.WriteLine("Not Found  2222");

        foreach (Celebrity celebrity in repository.getAllCelebritiesBySurname("Chomsky"))
        {
            Console.WriteLine($"Id = {celebrity.Id}, Firstname = {celebrity.Firstname}," +
                $"Surname = {celebrity.Surname}, PhotoPath = {celebrity.Photopath} ");

        }
        foreach (Celebrity celebrity in repository.getAllCelebritiesBySurname("Knuth"))
        {
            Console.WriteLine($"Id = {celebrity.Id}, Firstname = {celebrity.Firstname}," +
                $"Surname = {celebrity.Surname}, PhotoPath = {celebrity.Photopath} ");

        }
        foreach (Celebrity celebrity in repository.getAllCelebritiesBySurname("XXXX"))
        {
            Console.WriteLine($"Id = {celebrity.Id}, Firstname = {celebrity.Firstname}," +
                $"Surname = {celebrity.Surname}, PhotoPath = {celebrity.Photopath} ");
        }
        Console.WriteLine($"PhototPathById = {repository.getPhototPathById(4)}");
        Console.WriteLine($"PhototPathById = {repository.getPhototPathById(6)}");
        Console.WriteLine($"PhototPathById = {repository.getPhototPathById(222)}");

    }

