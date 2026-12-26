using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.IO;
using System.Threading.Tasks;
using System.Text.Json;

namespace var8
{
    public static class OrderService
    {
        private static readonly string FilePath = "orders.json";

        public static List<Order> LoadOrders()
        {
            if (!File.Exists(FilePath))
                return new List<Order>();

            string json = File.ReadAllText(FilePath);
            return JsonSerializer.Deserialize<List<Order>>(json);
        }

        public static void SaveOrders(IEnumerable<Order> orders)
        {
            string json = JsonSerializer.Serialize(orders, new JsonSerializerOptions { WriteIndented = true });
            File.WriteAllText(FilePath, json);
        }
    }
}
