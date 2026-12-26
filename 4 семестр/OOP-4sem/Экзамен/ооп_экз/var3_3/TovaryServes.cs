using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.IO;
using System.Text.Json;

namespace var3_3
{
    public static class TovaryServes
    {
        private static readonly string FilePath = "Tovary.json";

        public static List<Tovary> LoadTovary(){
            if (!File.Exists(FilePath))
            {
                return new List<Tovary>();
            }
            string json = File.ReadAllText(FilePath);
            return JsonSerializer.Deserialize<List<Tovary>>(json);
        }

        public static void SaveTovary(IEnumerable<Tovary> tovaries) { 
            string json = JsonSerializer.Serialize(tovaries, new JsonSerializerOptions { WriteIndented = true});
            File.WriteAllText(FilePath, json);
        }
    }
}
