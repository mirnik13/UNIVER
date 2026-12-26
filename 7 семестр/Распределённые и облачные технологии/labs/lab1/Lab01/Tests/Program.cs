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

            try
            {
                TestSuccessfulSearch();
                Console.WriteLine("[PASS] Успешный поиск автомобиля");
                passed++;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[FAIL] Успешный поиск автомобиля: {ex.Message}");
            }

            try
            {
                TestUnknownOperation();
                Console.WriteLine("[PASS] Неизвестная операция");
                passed++;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[FAIL] Неизвестная операция: {ex.Message}");
            }

            try
            {
                TestInvalidData();
                Console.WriteLine("[PASS] Некорректные данные");
                passed++;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[FAIL] Некорректные данные: {ex.Message}");
            }

            try
            {
                await TestUnavailableServer();
                Console.WriteLine("[PASS] Недоступный сервер");
                passed++;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[FAIL] Недоступный сервер: {ex.Message}");
            }

            Console.WriteLine($"Результат: {passed}/4 тестов пройдено");
            return passed == 4 ? 0 : 1;
        }

        private static void TestSuccessfulSearch()
        {
            RequestHandler handler = CreateHandler();

            Request request = new Request
            {
                Operation = Operations.SearchCar,
                Data = JsonSerializer.SerializeToElement(new SearchCar
                {
                    model = "Honda Civic"
                })
            };

            Response response = handler.Handle(request);

            if (!response.Success)
            {
                throw new Exception("Автомобиль не найден.");
            }
        }

        private static void TestUnknownOperation()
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
        }

        private static void TestInvalidData()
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
            Service service = new Service();
            service.InitializeTestData();

            return new RequestHandler(service);
        }
    }
}
