using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text.Json;


namespace DAL003
{
    public interface IRepository : IDisposable
    {
        string BasePath { get; }
        Celebrity[] GetAllCelebrities();
        Celebrity? GetCelebrityById(int id);
        Celebrity[] GetCelebritiesBySurname(string surname);
        string? GetPhotoPathById(int id);
    }

    public record Celebrity(int Id, string Firstname, string Surname, string PhotoPath);

    public class Repository : IRepository
    {
        public static string JSONFileName = "Celebrities.json";
        public string BasePath { get; }
        private readonly string _filePath;
        private List<Celebrity> _celebrities;

        public Repository(string directory)
        {
            BasePath = Path.Combine(Directory.GetCurrentDirectory(), directory);
            _filePath = Path.Combine(BasePath, JSONFileName);

            if (!Directory.Exists(BasePath)) Directory.CreateDirectory(BasePath);
            if (!File.Exists(_filePath)) File.WriteAllText(_filePath, "[]");

            LoadData();
        }

        private void LoadData()
        {
            var json = File.ReadAllText(_filePath);
            _celebrities = JsonSerializer.Deserialize<List<Celebrity>>(json) ?? new List<Celebrity>();
        }

        public Celebrity[] GetAllCelebrities() => _celebrities.ToArray();

        public Celebrity? GetCelebrityById(int id) => _celebrities.FirstOrDefault(c => c.Id == id);

        public Celebrity[] GetCelebritiesBySurname(string surname) =>
            _celebrities.Where(c => c.Surname.Equals(surname, StringComparison.OrdinalIgnoreCase)).ToArray();

        public string? GetPhotoPathById(int id) => GetCelebrityById(id)?.PhotoPath;
        public static Repository Create(string directory)
        {
            return new Repository(directory);
        }
        public void Dispose() { }
    }
}
