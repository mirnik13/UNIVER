using System;

public class Movie
{
    public string Name { get; set; }
    public string Director { get; set; }
    public int Year { get; set; }

    public Movie(string name, string director, int year)
    {
        if (year < 0)
        {
            Console.WriteLine("Год не может быть отрицательным");
            return;
        }

        Name = name;
        Director = director;
        Year = year;
    }


    public override string ToString()
    {
        return $"Фильм: {Name}, режиссер: {Director}, год выпуска: {Year}";
    }

}


class Program
{
    public static void Main(string[] args)
    {
        Movie movie = new Movie("Мегаладон", "Иванов Иван Иванович", 2015);

        Console.WriteLine(movie.ToString());
    }
}