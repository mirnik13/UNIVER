using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using System.Text.Json;

public class Repository : IRepository
{
    public string BasePath { get; } // Директория для JSON и фото
    private readonly string _jsonFilePath;

    public Repository(string basePath)
    {
        BasePath = basePath;
        _jsonFilePath = Path.Combine(basePath, "celebrities.json");

        // Создаём JSON-файл, если он отсутствует
        if (!File.Exists(_jsonFilePath))
        {
            File.WriteAllText(_jsonFilePath, "[]");
        }
    }

    // Получение всех знаменитостей
    public Celebrity[] getAllCelebrities()
    {
        string json = File.ReadAllText(_jsonFilePath);
        return JsonSerializer.Deserialize<Celebrity[]>(json) ?? Array.Empty<Celebrity>();
    }

    // Получение знаменитости по ID
    public Celebrity? getCelebrityById(int id)
    {
        return getAllCelebrities().FirstOrDefault(c => c.Id == id);
    }

    // Получение знаменитостей по фамилии
    public Celebrity[] getCelebritiesBySurname(string surname)
    {
        return getAllCelebrities().Where(c => c.Surname.Equals(surname, StringComparison.OrdinalIgnoreCase)).ToArray();
    }

    // Получение пути к фотографии по ID
    public string? getPhotoPathById(int id)
    {
        var celebrity = getCelebrityById(id);
        if (celebrity != null)
        {
            string photoFullPath = Path.Combine(BasePath, celebrity.PhotoPath);
            return File.Exists(photoFullPath) ? celebrity.PhotoPath : null;
        }
        return null;
    }

    // Добавление новой знаменитости
    public void AddCelebrity(Celebrity newCelebrity)
    {
        var celebrities = getAllCelebrities().ToList();
        celebrities.Add(newCelebrity);
        SaveToJson(celebrities);
    }

    // Сохранение данных в JSON
    private void SaveToJson(List<Celebrity> celebrities)
    {
        string json = JsonSerializer.Serialize(celebrities, new JsonSerializerOptions { WriteIndented = true });
        File.WriteAllText(_jsonFilePath, json);
    }

    // Реализация IDisposable
    public void Dispose() { }
}
