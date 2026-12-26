

public interface IRepository : IDisposable
{
   string BasePath { get; } // полный дирректорий для Json и фотографий
    Celebrity[] getAllCelebrities(); // получить все список знаменитостей
    Celebrity? getCelebrityById(int id);// получить знаменитость по Id
    Celebrity[] getCelebritiesBySurname(string Surname);//  получить знаменитость по фамилии
    string? getPhotoPathById(int id); // получить путь для Get-запроса к фотографии
}

public record Celebrity (int Id, string Firstname,string Surname, string PhotoPath);