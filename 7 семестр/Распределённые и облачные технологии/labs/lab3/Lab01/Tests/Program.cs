using System.Net;
using System.Net.Sockets;
using System.Text.Json;
using Client;
using Contracts;
using Contracts.dataClasses;
using Server;

namespace Lab01.Tests
{
    internal class Program
    {
        static async Task<int> Main()
        {
            int passed = 0;
            int total = 8;

            passed += await Run("1. Один клиент", TestOneClient);
            passed += await Run("2. Два клиента", TestTwoClients);
            passed += await Run("3. Параллельная обработка", TestParallelProcessing);
            passed += await Run("4. Race Condition", TestRaceCondition);
            passed += await Run("Неизвестная операция", TestUnknownOperation);
            passed += await Run("Некорректные данные", TestInvalidData);
            passed += await Run("Ресурс не существует", TestMissingResource);
            passed += await Run("Недоступный сервер", TestUnavailableServer);

            Console.WriteLine($"Результат: {passed}/{total} тестов пройдено");
            return passed == total ? 0 : 1;
        }

        private static async Task<int> Run(string name, Func<Task> test)
        {
            try
            {
                await test();
                Console.WriteLine($"[PASS] {name}");
                return 1;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[FAIL] {name}: {ex.Message}");
                return 0;
            }
        }

        private static async Task TestOneClient()
        {
            await using ServerHost host = await ServerHost.StartAsync(delayMs: 0);

            using ClientLibrary client = new ClientLibrary();
            await client.ConnectAsync("127.0.0.1", host.Port);

            Response response = await client.SendAsync(Operations.SearchCar, new SearchCar
            {
                model = "Honda Civic"
            });

            if (!response.Success)
            {
                throw new Exception("Обычная обработка одним клиентом завершилась ошибкой.");
            }
        }

        private static async Task TestTwoClients()
        {
            await using ServerHost host = await ServerHost.StartAsync(delayMs: 0);

            using ClientLibrary client1 = new ClientLibrary();
            using ClientLibrary client2 = new ClientLibrary();
            await client1.ConnectAsync("127.0.0.1", host.Port);
            await client2.ConnectAsync("127.0.0.1", host.Port);

            Response response1 = await client1.SendAsync(Operations.SearchCar, new SearchCar { model = "Honda Civic" });
            Response response2 = await client2.SendAsync(Operations.SearchCar, new SearchCar { model = "Ford Focus" });

            if (!response1.Success || !response2.Success)
            {
                throw new Exception("Сервер не обработал запросы обоих клиентов.");
            }
        }

        private static async Task TestParallelProcessing()
        {
            await using ServerHost host = await ServerHost.StartAsync(delayMs: 10_000);

            using ClientLibrary client1 = new ClientLibrary();
            using ClientLibrary client2 = new ClientLibrary();
            await client1.ConnectAsync("127.0.0.1", host.Port);
            await client2.ConnectAsync("127.0.0.1", host.Port);

            DateTime from = new DateTime(2026, 10, 10);
            DateTime to = new DateTime(2026, 10, 12);

            Task<Response> task1 = client1.SendAsync(Operations.CreateRental, new CreateRental
            {
                carModel = "Honda Civic",
                customerName = "Ivan Petrov",
                fromDate = from,
                toDate = to
            });

            await Task.Delay(400);

            Task<Response> task2 = client2.SendAsync(Operations.CreateRental, new CreateRental
            {
                carModel = "Ford Focus",
                customerName = "Anna Ivanova",
                fromDate = from,
                toDate = to
            });

            Response[] responses = await Task.WhenAll(task1, task2);

            if (!responses[0].Success || !responses[1].Success)
            {
                throw new Exception("Параллельные запросы на аренду разных автомобилей не выполнены.");
            }

            ProcessingLogEntry[] starts = host.Service.ProcessingLog
                .Where(e => e.Phase == "START" && e.Operation == Operations.CreateRental)
                .OrderBy(e => e.Time)
                .ToArray();

            ProcessingLogEntry[] ends = host.Service.ProcessingLog
                .Where(e => e.Phase == "END" && e.Operation == Operations.CreateRental)
                .OrderBy(e => e.Time)
                .ToArray();

            if (starts.Length < 2 || ends.Length < 2)
            {
                throw new Exception("Не зафиксированы START/END обоих клиентов.");
            }

            DateTime firstStart = starts[0].Time;
            DateTime secondStart = starts[1].Time;
            DateTime firstEnd = ends[0].Time;

            Console.WriteLine($"    {starts[0]}");
            Console.WriteLine($"    {starts[1]}");
            Console.WriteLine($"    {ends[0]}");
            Console.WriteLine($"    {ends[1]}");

            if (secondStart >= firstEnd)
            {
                throw new Exception("Client 2 начал обработку после завершения Client 1 — параллелизма нет.");
            }

            double overlapSeconds = (firstEnd - secondStart).TotalSeconds;
            Console.WriteLine($"    Перекрытие обработки: {overlapSeconds:F1} с (Client 2 START раньше Client 1 END).");
        }

        private static async Task TestRaceCondition()
        {
            await using ServerHost host = await ServerHost.StartAsync(delayMs: 10_000);

            using ClientLibrary client1 = new ClientLibrary();
            using ClientLibrary client2 = new ClientLibrary();
            await client1.ConnectAsync("127.0.0.1", host.Port);
            await client2.ConnectAsync("127.0.0.1", host.Port);

            DateTime from = new DateTime(2026, 11, 1);
            DateTime to = new DateTime(2026, 11, 5);

            CreateRental sameCar = new CreateRental
            {
                carModel = "Toyota Corolla",
                customerName = "Ivan Petrov",
                fromDate = from,
                toDate = to
            };

            CreateRental sameCarOtherCustomer = new CreateRental
            {
                carModel = "Toyota Corolla",
                customerName = "Anna Ivanova",
                fromDate = from,
                toDate = to
            };

            Task<Response> task1 = client1.SendAsync(Operations.CreateRental, sameCar);
            await Task.Delay(400);
            Task<Response> task2 = client2.SendAsync(Operations.CreateRental, sameCarOtherCustomer);

            Response[] responses = await Task.WhenAll(task1, task2);

            int active = host.Service.CountActiveRentals("Toyota Corolla");

            Console.WriteLine($"    Client 1 Success={responses[0].Success}, Client 2 Success={responses[1].Success}");
            Console.WriteLine($"    Активных аренд Toyota Corolla: {active} (ожидался 1 свободный автомобиль).");

            if (!responses[0].Success || !responses[1].Success)
            {
                throw new Exception("Race Condition не воспроизведена: один из клиентов получил отказ.");
            }

            if (active < 2)
            {
                throw new Exception("Ожидалось две активные аренды одной машины после гонки.");
            }
        }

        private static Task TestUnknownOperation()
        {
            RequestHandler handler = CreateHandler();

            Request request = new Request
            {
                Operation = "Unknown",
                Data = JsonSerializer.SerializeToElement(new { })
            };

            Response response = handler.Handle(request);

            if (response.ErrorCode != "UNKNOWN_OPERATION")
            {
                throw new Exception("Сервер принял неизвестную операцию.");
            }

            return Task.CompletedTask;
        }

        private static Task TestInvalidData()
        {
            RequestHandler handler = CreateHandler();

            Request request = new Request
            {
                Operation = Operations.CreateRental,
                Data = JsonSerializer.SerializeToElement(new CreateRental
                {
                    carModel = "",
                    customerName = "Ivan"
                })
            };

            Response response = handler.Handle(request);

            if (response.ErrorCode != "INVALID_DATA")
            {
                throw new Exception("Сервер принял некорректные данные для аренды.");
            }

            return Task.CompletedTask;
        }

        private static Task TestMissingResource()
        {
            RequestHandler handler = CreateHandler();

            Request request = new Request
            {
                Operation = Operations.SearchCar,
                Data = JsonSerializer.SerializeToElement(new SearchCar { model = "No Such Car" })
            };

            Response response = handler.Handle(request);

            if (response.ErrorCode != "CAR_NOT_FOUND")
            {
                throw new Exception("Отсутствующий ресурс обработан неверно.");
            }

            return Task.CompletedTask;
        }

        private static async Task TestUnavailableServer()
        {
            TcpListener listener = new TcpListener(IPAddress.Loopback, 0);
            listener.Start();
            int port = ((IPEndPoint)listener.LocalEndpoint).Port;
            listener.Stop();

            using ClientLibrary client = new ClientLibrary();

            try
            {
                await client.ConnectAsync("127.0.0.1", port);
            }
            catch (SocketException)
            {
                return;
            }

            throw new Exception("Клиент подключился к выключенному серверу.");
        }

        private static RequestHandler CreateHandler()
        {
            Service service = new Service { ProcessingDelayMs = 0 };
            service.InitializeTestData();
            return new RequestHandler(service);
        }
    }

    internal sealed class ServerHost : IAsyncDisposable
    {
        private readonly CancellationTokenSource cts;
        private readonly Task serverTask;

        public Service Service { get; }
        public int Port { get; }

        private ServerHost(Service service, int port, CancellationTokenSource cts, Task serverTask)
        {
            Service = service;
            Port = port;
            this.cts = cts;
            this.serverTask = serverTask;
        }

        public static async Task<ServerHost> StartAsync(int delayMs)
        {
            Service service = new Service { ProcessingDelayMs = delayMs };
            service.InitializeTestData();

            CancellationTokenSource cts = new CancellationTokenSource();
            ServerLibrary server = new ServerLibrary(0, service);
            Task serverTask = server.StartAsync(cts.Token);

            for (int i = 0; i < 40 && server.Port == 0; i++)
            {
                await Task.Delay(50);
            }

            if (server.Port == 0)
            {
                cts.Cancel();
                throw new Exception("Сервер не начал прослушивание порта.");
            }

            return new ServerHost(service, server.Port, cts, serverTask);
        }

        public async ValueTask DisposeAsync()
        {
            cts.Cancel();
            try
            {
                await serverTask.WaitAsync(TimeSpan.FromSeconds(2));
            }
            catch (TimeoutException)
            {
            }
            catch (OperationCanceledException)
            {
            }

            cts.Dispose();
        }
        private static async Task TestRaceCondition()
        {
            await using ServerHost host = await ServerHost.StartAsync(delayMs: 3000); // 3 сек достаточно для теста

            using ClientLibrary client1 = new ClientLibrary();
            using ClientLibrary client2 = new ClientLibrary();
            await client1.ConnectAsync("127.0.0.1", host.Port);
            await client2.ConnectAsync("127.0.0.1", host.Port);

            DateTime from = new DateTime(2026, 11, 1);
            DateTime to = new DateTime(2026, 11, 5);

            CreateRental req1 = new CreateRental { carModel = "Toyota Corolla", customerName = "Ivan Petrov", fromDate = from, toDate = to };
            CreateRental req2 = new CreateRental { carModel = "Toyota Corolla", customerName = "Anna Ivanova", fromDate = from, toDate = to };

            // Запускаем одновременно
            Task<Response> task1 = client1.SendAsync(Operations.CreateRental, req1);
            await Task.Delay(200); // Гарантируем, что второй клиент отправит запрос, пока первый "спит" в lock
            Task<Response> task2 = client2.SendAsync(Operations.CreateRental, req2);

            Response[] responses = await Task.WhenAll(task1, task2);

            int active = host.Service.CountActiveRentals("Toyota Corolla");

            Console.WriteLine($"    Client 1 Success={responses[0].Success}, Client 2 Success={responses[1].Success}");

            // ТЕПЕРЬ МЫ ОЖИДАЕМ, ЧТО RACE CONDITION ИСПРАВЛЕН
            if (responses[0].Success && responses[1].Success)
            {
                throw new Exception("Синхронизация НЕ работает! Оба клиента забронировали 1 автомобиль.");
            }

            if (active != 1)
            {
                throw new Exception($"Ожидалась 1 активная аренда, по факту: {active}.");
            }
            Console.WriteLine("    [УСПЕХ] Взаимное исключение работает. Ресурс забронирован только 1 раз.");
        }
    }
}
