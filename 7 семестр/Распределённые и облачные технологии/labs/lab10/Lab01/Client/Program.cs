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
                string host = Environment.GetEnvironmentVariable("SERVER_HOST") ?? "127.0.0.1";
                int port = int.Parse(Environment.GetEnvironmentVariable("SERVER_PORT") ?? "5000");
                await client.ConnectAsync(host, port);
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
                Console.WriteLine("--- БИЗНЕС-ЛОГИКА ---");
                Console.WriteLine("1. Поиск автомобиля");
                Console.WriteLine("2. Создать аренду (Успешная транзакция)");
                Console.WriteLine("3. Создать аренду (Искусственная ошибка - ROLLBACK)");
                Console.WriteLine("4. Синхронизация времени с сервером");
                Console.WriteLine("5. Вернуть автомобиль");
                Console.WriteLine("6. Отменить аренду");

                Console.WriteLine("--- ОТКАЗОУСТОЙЧИВОСТЬ И PUB/SUB (ЛР 5, 6) ---");
                Console.WriteLine("7. УБИТЬ Primary БД (Симуляция отказа)");
                Console.WriteLine("8. ВОССТАНОВИТЬ Primary БД");
                Console.WriteLine("9. СЛОМАТЬ Notification Service");

                Console.WriteLine("--- АЛГОРИТМ КОНСЕНСУСА (ЛР 7) ---");
                Console.WriteLine("10. Эксп. 1: Все узлы доступны (Голосов: 5/5 -> Консенсус)");
                Console.WriteLine("11. Эксп. 2: Отказ Лидера Node 5 (Голосов: 4/5 -> Консенсус)");
                Console.WriteLine("12. Эксп. 3: Отказ двух узлов Node 4,5 (Голосов: 3/5 -> Консенсус)");
                Console.WriteLine("13. Эксп. 4: Отказ ТРЕХ узлов Node 3,4,5 (Голосов: 2/5 -> НЕТ КОНСЕНСУСА)");
                Console.WriteLine("14. Восстановить все узлы кластера");
                Console.WriteLine("15. Версия сервера и экземпляр Pod (CI/CD)");

                Console.WriteLine("0. Выход");
                Console.Write("Выберите операцию: ");

                string? choice = Console.ReadLine();

                try
                {
                    switch (choice)
                    {
                        // Бизнес-логика
                        case "1": await SearchCarAsync(client); break;
                        case "2": await CreateRentalAsync(client, simulateError: false); break;
                        case "3": await CreateRentalAsync(client, simulateError: true); break;
                        case "4": await SyncTimeAsync(client); break;
                        case "5": await FinishRentalAsync(client, Operations.ReturnCar); break;
                        case "6": await FinishRentalAsync(client, Operations.CancelRental); break;

                        // Управление инфраструктурой (ЛР 5, 6)
                        case "7": await SendClusterCommandAsync(client, Operations.KillPrimary); break;
                        case "8": await SendClusterCommandAsync(client, Operations.RestorePrimary); break;
                        case "9": await SendClusterCommandAsync(client, Operations.BreakNotification); break;

                        // Эксперименты с консенсусом (ЛР 7)
                        case "10": await RunConsensusExperiment(client, 1); break;
                        case "11": await RunConsensusExperiment(client, 2); break;
                        case "12": await RunConsensusExperiment(client, 3); break;
                        case "13": await RunConsensusExperiment(client, 4); break;
                        case "14": await RestoreAllNodes(client); break;
                        case "15": await SendClusterCommandAsync(client, Operations.GetServerInfo); break;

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

        // --- МЕТОДЫ ДЛЯ ЛР 7 (КОНСЕНСУС) ---
        private static async Task RunConsensusExperiment(ClientLibrary client, int expNum)
        {
            Console.WriteLine($"\n--- ЗАПУСК ЭКСПЕРИМЕНТА {expNum} ---");
            await RestoreAllNodes(client); // Сначала всё чиним перед новым экспериментом

            // Ломаем узлы в зависимости от номера эксперимента
            if (expNum >= 2) await SendNodeCommand(client, Operations.FailNode, 5); // Ломаем текущего Лидера (Node 5)
            if (expNum >= 3) await SendNodeCommand(client, Operations.FailNode, 4); // Ломаем Node 4
            if (expNum >= 4) await SendNodeCommand(client, Operations.FailNode, 3); // Ломаем Node 3

            // Если убили лидера, нужно подождать, пока Heartbeat на сервере заметит это и проведет перевыборы (Heartbeat проверяет каждые 3 сек)
            if (expNum >= 2)
            {
                Console.WriteLine("Ждем 4 секунды, чтобы сервер обнаружил таймаут Лидера и провел новые выборы...");
                await Task.Delay(4000);
            }

            Console.WriteLine("Отправляем предложение (PROPOSE) на изменение статуса аренды...");
            var data = new ChangeRentalStatusReq { RentalId = 1, NewStatus = "COMPLETED" };
            Response response = await client.SendAsync(Operations.ChangeRentalStatus, data);

            PrintResponse(response);
            Console.WriteLine("СМОТРИТЕ В КОНСОЛЬ СЕРВЕРА: там отображен процесс голосования и подсчета Majority!");
        }

        private static async Task RestoreAllNodes(ClientLibrary client)
        {
            for (int i = 1; i <= 5; i++)
            {
                await SendNodeCommand(client, Operations.RestoreNode, i);
            }
            Console.WriteLine("Все 5 узлов кластера консенсуса восстановлены.");
        }

        private static async Task SendNodeCommand(ClientLibrary client, string op, int id)
        {
            await client.SendAsync(op, new NodeControlReq { NodeId = id });
        }
        // ----------------------------------


        // --- СТАРЫЕ МЕТОДЫ ---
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

        private static async Task FinishRentalAsync(ClientLibrary client, string operation)
        {
            Console.Write("Номер аренды: ");
            int id = int.Parse(Console.ReadLine() ?? "");
            PrintResponse(await client.SendAsync(operation, new { rentalId = id }));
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
                Console.WriteLine($"\n[ОШИБКА ОПЕРАЦИИ]: {response.ErrorCode} -> {response.ErrorMessage}");
                return;
            }
            Console.WriteLine("\n[ОПЕРАЦИЯ УСПЕШНА]");
            if (response.Data.HasValue)
            {
                Console.WriteLine(JsonSerializer.Serialize(response.Data.Value, new JsonSerializerOptions { WriteIndented = true }));
            }
        }
    }
}
