using System.Diagnostics;
using System.Net.Sockets;
using System.Text.Json;
using Contracts;
using Contracts.dataClasses;

namespace Client
{
    internal class Program
    {
        private static readonly TimeSpan clockOffset = TimeSpan.FromSeconds(7);
        private static TimeSpan calculatedOffset = TimeSpan.Zero;
        private static DateTime GetLocalTime() => DateTime.UtcNow + clockOffset;
        private static DateTime GetCorrectedTime() => GetLocalTime() + calculatedOffset;

        static async Task Main()
        {
            using ClientLibrary client = new ClientLibrary();
            try
            {
                Console.WriteLine("Подключение к серверу...");
                await client.ConnectAsync("127.0.0.1", 5000);
                Console.WriteLine("Подключение установлено");
            }
            catch (SocketException ex)
            {
                Console.WriteLine($"Сервер недоступен: {ex.Message}");
                return;
            }

            await RunMenuAsync(client);
        }

        private static async Task RunMenuAsync(ClientLibrary client)
        {
            while (true)
            {
                Console.WriteLine();
                Console.WriteLine($"[Лок. время]: {GetLocalTime():HH:mm:ss.fff} | [Скорр.]: {GetCorrectedTime():HH:mm:ss.fff}");
                Console.WriteLine("1. Поиск автомобиля");
                Console.WriteLine("2. Создать аренду (Успешная транзакция)");
                Console.WriteLine("3. Создать аренду (Искусственная ошибка - ROLLBACK)");
                Console.WriteLine("4. Синхронизация времени с сервером");
                Console.WriteLine("7. УБИТЬ Primary БД (Симуляция отказа)");
                Console.WriteLine("8. ВОССТАНОВИТЬ Primary БД");
                Console.WriteLine("9. СЛОМАТЬ Notification Service");
                Console.WriteLine("0. Выход");
                Console.Write("Выберите операцию: ");

                string? choice = Console.ReadLine();

                try
                {
                    switch (choice)
                    {
                        case "1": await SearchCarAsync(client); break;
                        case "2": await CreateRentalAsync(client, simulateError: false); break;
                        case "3": await CreateRentalAsync(client, simulateError: true); break;
                        case "4": await SyncTimeAsync(client); break;

                        case "7": await SendClusterCommandAsync(client, Operations.KillPrimary); break;
                        case "8": await SendClusterCommandAsync(client, Operations.RestorePrimary); break;
                        case "9": await SendClusterCommandAsync(client, Operations.BreakNotification); break;
                        case "0": return;
                        default: Console.WriteLine("Неизвестный пункт меню."); break;
                    }
                }
                catch (FormatException ex)
                {
                    Console.WriteLine($"Некорректные данные: {ex.Message}");
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"Ошибка: {ex.Message}");
                }
            }
        }

        private static async Task SearchCarAsync(ClientLibrary client)
        {
            Console.Write("Модель автомобиля: ");
            SearchCar data = new SearchCar { model = Console.ReadLine() ?? string.Empty };
            Response response = await client.SendAsync(Operations.SearchCar, data);
            PrintResponse(response);
        }

        private static async Task CreateRentalAsync(ClientLibrary client, bool simulateError)
        {
            Console.Write("Модель автомобиля: ");
            string model = Console.ReadLine() ?? string.Empty;

            Console.Write("Имя клиента (например: Ivan Petrov): ");
            string customer = Console.ReadLine() ?? string.Empty;

            Console.Write("Дата начала аренды (дд.мм.гггг): ");
            DateTime from = ReadDateRequired();

            Console.Write("Дата окончания (дд.мм.гггг): ");
            DateTime to = ReadDateRequired();

            CreateRental data = new CreateRental
            {
                carModel = model,
                customerName = customer,
                fromDate = from,
                toDate = to,
                SimulateError = simulateError
            };

            Response response = await client.SendAsync(Operations.CreateRental, data);
            PrintResponse(response);
        }

        private static async Task SendClusterCommandAsync(ClientLibrary client, string operation)
        {
            Console.WriteLine($"Отправка команды {operation}...");
            Response response = await client.SendAsync(operation, new { });
            PrintResponse(response);
        }

        private static async Task SyncTimeAsync(ClientLibrary client)
        {
            DateTime requestTimeReal = DateTime.UtcNow;
            DateTime requestTimeLocal = GetLocalTime();

            Response response = await client.SendAsync(Operations.GetServerTime, new { });
            DateTime responseTimeReal = DateTime.UtcNow;

            if (!response.Success || response.Data == null) return;
            DateTime serverTime = response.Data.Value.GetProperty("ServerTime").GetDateTime();

            TimeSpan rtt = responseTimeReal - requestTimeReal;
            calculatedOffset = serverTime - (requestTimeLocal + rtt / 2);
            Console.WriteLine($"Успешно! Скорректированное время: {GetCorrectedTime():HH:mm:ss.fff}");
        }

        private static DateTime ReadDateRequired()
        {
            string? text = Console.ReadLine();
            if (string.IsNullOrWhiteSpace(text) || !DateTime.TryParse(text, out DateTime date))
                throw new FormatException("Введите дату в формате дд.мм.гггг.");
            return date;
        }

        private static void PrintResponse(Response response)
        {
            if (!response.Success)
            {
                Console.WriteLine($"Ошибка [{response.ErrorCode}]: {response.ErrorMessage}");
                return;
            }
            Console.WriteLine("Операция выполнена успешно.");
            if (response.Data.HasValue)
            {
                Console.WriteLine(JsonSerializer.Serialize(response.Data.Value, new JsonSerializerOptions { WriteIndented = true }));
            }
        }
    }
}