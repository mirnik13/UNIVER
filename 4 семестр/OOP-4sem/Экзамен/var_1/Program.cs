using System;

public class Books
{
    public string Title { get; set; }
    public string Author { get; set; }
    public string Description { get; set; }

    public Books(string title, string author, string desc) {
        Author = author;
        Description = desc;
        Title = title;
    }

    public override string ToString()
    {
        return $"Автор: {Author}, навзание: {Title}, Описание: {Description}";
    }
}

class Program
{
    public static void Main(string[] args)
    {
        Books book_1 = new Books("Твое сердце будет разбито", "Анна Джейн", "Современный роман.");
        Books book_2 = new Books("10 негритят", "Агата Кристи", "Детектив. Бестселлер.");
        Books book_3 = new Books("Мара и Морок", "Лия Арден", "Фэнтези-роман.");

        Books[] Library = new Books[] { book_1, book_2, book_3 };

        foreach(var book in Library)
        {
            Console.WriteLine(book.ToString());
        }
    }
}

