using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Text.Json;
using System.IO;

namespace var9_3
{
    public class Helper
    {
        private static readonly string FilePath = "HistoryTrainings.json";
        public static List<Trainings> LoadTrainings() {
            if (!File.Exists(FilePath))
            {
                return new List<Trainings> ();
            }

            string json = File.ReadAllText(FilePath);
            return JsonSerializer.Deserialize<List<Trainings>>(json);
        }


        public static void SaveTrainings(IEnumerable<Trainings> trainings)
        {
            string json = JsonSerializer.Serialize(trainings, new JsonSerializerOptions { WriteIndented = true});
            File.WriteAllText(FilePath, json);
        }
    }
}
