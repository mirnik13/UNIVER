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
                Console.WriteLine($"[Локальное время]: {GetLocalTime():HH:mm:ss.fff}");
                Console.WriteLine($"[Скорректированное]: {GetCorrectedTime():HH:mm:ss.fff}");
                Console.WriteLine("1. Поиск автомобиля");
                Console.WriteLine("2. Создать аренду (Успешная транзакция)");
                Console.WriteLine("3. Создать аренду (Искусственная ошибка - проверка ROLLBACK)");
                Console.WriteLine("4. Отменить аренду");
                Console.WriteLine("5. Вернуть автомобиль");
                Console.WriteLine("6. Синхронизация времени с сервером");
                Console.WriteLine("0. Выход");
                Console.Write("Выберите операцию: ");

                string? choice = Console.ReadLine();

                try
                {
                    switch (choice)
                    {
                        case "1":
                            await SearchCarAsync(client);
                            break;
                        case "2":
                            await CreateRentalAsync(client, simulateError: false);
                            break;
                        case "3":
                            await CreateRentalAsync(client, simulateError: true);
                            break;
                        case "4":
                            await CancelRentalAsync(client);
                            break;
                        case "5":
                            await ReturnCarAsync(client);
                            break;
                        case "6":
                            await SyncTimeAsync(client);
                            break;
                        case "0":
                            return;
                        default:
                            Console.WriteLine("Неизвестный пункт меню.");
                            break;
                    }
                }
                catch (FormatException ex)
                {
                    Console.WriteLine($"Некорректные данные: {ex.Message}");
                }
                catch (IOException ex)
                {
                    Console.WriteLine($"Ошибка соединения: {ex.Message}");
                    return;
                }
                catch (SocketException ex)
                {
                    Console.WriteLine($"Сетевая ошибка: {ex.Message}");
                    return;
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

            SearchCar data = new SearchCar
            {
                model = Console.ReadLine() ?? string.Empty
            };

            Response response = await client.SendAsync(
                Operations.SearchCar,
                data);

            PrintResponse(response);
        }

        private static async Task CreateRentalAsync(ClientLibrary client, bool simulateError)
        {
            Console.Write("Модель автомобиля: ");
            string model = Console.ReadLine() ?? string.Empty;

            Console.Write("Имя клиента: ");
            string customer = Console.ReadLine() ?? string.Empty;

            Console.Write("Дата начала аренды (дд.мм.гггг): ");
            DateTime from = ReadDateRequired();

            Console.Write("Дата окончания аренды (дд.мм.гггг): ");
            DateTime to = ReadDateRequired();

            CreateRental data = new CreateRental
            {
                carModel = model,
                customerName = customer,
                fromDate = from,
                toDate = to,
                SimulateError = simulateError 
            };

            Response response = await client.SendAsync(
                Operations.CreateRental,
                data);

            PrintResponse(response);
        }

        private static async Task CancelRentalAsync(ClientLibrary client)
        {
            Console.Write("Id аренды для отмены: ");
            if (!int.TryParse(Console.ReadLine(), out int id))
            {
                Console.WriteLine("Неверный идентификатор.");
                return;
            }

            CancelRental data = new CancelRental { rentalId = id };

            Response response = await client.SendAsync(
                Operations.CancelRental,
                data);

            PrintResponse(response);
        }

        private static async Task ReturnCarAsync(ClientLibrary client)
        {
            Console.Write("Id аренды для возврата: ");
            if (!int.TryParse(Console.ReadLine(), out int id))
            {
                Console.WriteLine("Неверный идентификатор.");
                return;
            }

            ReturnCar data = new ReturnCar { rentalId = id };

            Response response = await client.SendAsync(
                Operations.ReturnCar,
                data);

            PrintResponse(response);
        }

        private static async Task SyncTimeAsync(ClientLibrary client)
        {
            Console.WriteLine("\n--- Синхронизация времени ---");
            Console.WriteLine($"Локальное время до синхр.: {GetLocalTime():HH:mm:ss.fff}");

            DateTime requestTimeReal = DateTime.UtcNow;
            DateTime requestTimeLocal = GetLocalTime();

            Console.WriteLine("Отправка TIME_REQUEST...");
            Response response = await client.SendAsync(Operations.GetServerTime, new { });

            DateTime responseTimeReal = DateTime.UtcNow;

            if (!response.Success || response.Data == null)
            {
                Console.WriteLine("Ошибка получения времени от сервера.");
                return;
            }

            DateTime serverTime = response.Data.Value.GetProperty("ServerTime").GetDateTime();

            TimeSpan rtt = responseTimeReal - requestTimeReal;
            TimeSpan networkDelay = rtt / 2;
            DateTime estimatedLocalTimeAtServer = requestTimeLocal + networkDelay;
            calculatedOffset = serverTime - estimatedLocalTimeAtServer;

            Console.WriteLine($"Время ответа сервера: {serverTime:HH:mm:ss.fff}");
            Console.WriteLine($"RTT: {rtt.TotalMilliseconds:F0} мс");
            Console.WriteLine($"Оценка задержки сети (RTT/2): {networkDelay.TotalMilliseconds:F0} мс");
            Console.WriteLine($"Вычисленная поправка времени: {calculatedOffset.TotalSeconds:F2} сек");
            Console.WriteLine($"Скорректированное время: {GetCorrectedTime():HH:mm:ss.fff}");
            Console.WriteLine("-----------------------------\n");
        }

        private static DateTime ReadDateRequired()
        {
            string? text = Console.ReadLine();

            if (string.IsNullOrWhiteSpace(text) || !DateTime.TryParse(text, out DateTime date))
            {
                throw new FormatException("Введите дату в формате дд.мм.гггг.");
            }

            return date;
        }

        private static void PrintResponse(Response response)
        {
            if (!response.Success)
            {
                Console.WriteLine(
                    $"Ошибка [{response.ErrorCode}]: {response.ErrorMessage}");
                return;
            }

            Console.WriteLine("Операция выполнена успешно");

            if (response.Data.HasValue)
            {
                string formattedJson = JsonSerializer.Serialize(
                    response.Data.Value,
                    new JsonSerializerOptions
                    {
                        WriteIndented = true
                    });

                Console.WriteLine(formattedJson);
            }
        }
    }
}