using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text.Json;

namespace DAL004
{
    public interface IRepository : IDisposable
    {
        string BasePath { get; }
        Celebrity[] GetAllCelebrities();
        Celebrity? GetCelebrityById(int id);
        Celebrity[] GetCelebritiesBySurname(string surname);
        string? GetPhotoPathById(int id);
        int? AddCelebrity(Celebrity celebrity);
        bool DelCelebrityById(int id);
        int? UpdCelebrityById(int id, Celebrity celebrity);
        int SaveChanges();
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

            if (!File.Exists(_filePath))
                throw new FileNotFoundException($"Could not find file '{_filePath}'.");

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

        public int? AddCelebrity(Celebrity celebrity)
        {
            if (!File.Exists(_filePath))
                throw new FileNotFoundException($"Файл данных не найден: {_filePath}");

            if (celebrity == null) return null;

            int newId = _celebrities.Count > 0 ? _celebrities.Max(c => c.Id) + 1 : 1;

            var newCelebrity = new Celebrity(newId, celebrity.Firstname, celebrity.Surname, celebrity.PhotoPath);
            _celebrities.Add(newCelebrity);

            return newId;
        }

        public bool DelCelebrityById(int id)
        {
            var celebrity = _celebrities.FirstOrDefault(c => c.Id == id);

            if (celebrity == null) return false;

            _celebrities.Remove(celebrity);

            if (!File.Exists(_filePath))
            {
                Console.WriteLine($"Файл не найден: {_filePath}. Не удалось сохранить изменения");
                return false;
            }

            SaveChanges();

            return true;
        }

        public int? UpdCelebrityById(int id, Celebrity updatedCelebrity)
        {
            var index = _celebrities.FindIndex(c => c.Id == id);
            if (index == -1) return null;

            _celebrities[index] = new Celebrity(id, updatedCelebrity.Firstname, updatedCelebrity.Surname, updatedCelebrity.PhotoPath);

            return id;
        }


        public int SaveChanges()
        {
        
            if (File.Exists(_filePath))
            {
                var json = JsonSerializer.Serialize(_celebrities, new JsonSerializerOptions { WriteIndented = true });
                File.WriteAllText(_filePath, json);
            }
            else
            {
                Console.WriteLine($"Файл не найден: {_filePath}. Данные не сохранены.");
            }

            return _celebrities.Count;
        }

        public static Repository Create(string directory) => new Repository(directory);


        public void Dispose() { }
    }
}