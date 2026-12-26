using System.Net;
using System.Net.Sockets;
using System.Text.Json;
using Client;
using Contracts;
using Contracts.dataClasses;
using Server;
using Microsoft.Data.SqlClient; 

namespace Lab01.Tests
{
    internal class Program
    {
        static async Task<int> Main()
        {
            int passed = 0;
            int total = 3;

            Console.WriteLine("Инициализация тестовой БД MSSQL");
            DatabaseHelper.InitializeDatabase();

            ResetCarStatus("Toyota Corolla");
            ResetCarStatus("Honda Civic");
            ResetCarStatus("Ford Focus");

            passed += await Run("1. Тест транзакции (COMMIT)", TestTransactionCommit);
            passed += await Run("2. Тест транзакции с ошибкой (ROLLBACK)", TestTransactionRollback);
            passed += await Run("3. Тест конкурентного доступа (lock в БД)", TestRaceConditionDB);

            Console.WriteLine($"\nРезультат: {passed}/{total} тестов пройдено");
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

        private static async Task TestTransactionCommit()
        {
            ResetCarStatus("Toyota Corolla");
            await using ServerHost host = await ServerHost.StartAsync(delayMs: 0);
            using ClientLibrary client = new ClientLibrary();
            await client.ConnectAsync("127.0.0.1", host.Port);

            Response response = await client.SendAsync(Operations.CreateRental, new CreateRental
            {
                carModel = "Toyota Corolla",
                customerName = "Ivan Petrov",
                fromDate = new DateTime(2026, 12, 1),
                toDate = new DateTime(2026, 12, 10),
                SimulateError = false
            });

            if (!response.Success) throw new Exception("Операция завершилась ошибкой.");

            bool isAvailable = CheckCarAvailability("Toyota Corolla");
            if (isAvailable) throw new Exception("COMMIT не сработал: машина всё ещё числится свободной в БД.");
        }

        private static async Task TestTransactionRollback()
        {
            ResetCarStatus("Honda Civic");
            await using ServerHost host = await ServerHost.StartAsync(delayMs: 0);
            using ClientLibrary client = new ClientLibrary();
            await client.ConnectAsync("127.0.0.1", host.Port);

            Response response = await client.SendAsync(Operations.CreateRental, new CreateRental
            {
                carModel = "Honda Civic",
                customerName = "Anna Ivanova",
                fromDate = new DateTime(2026, 12, 1),
                toDate = new DateTime(2026, 12, 10),
                SimulateError = true
            });

            if (response.Success) throw new Exception("Ожидалась ошибка сервера, но получен успех.");

            bool isAvailable = CheckCarAvailability("Honda Civic");
            if (!isAvailable) throw new Exception("ROLLBACK не сработал: статус машины в БД изменился на занят!");
        }

        private static async Task TestRaceConditionDB()
        {
            ResetCarStatus("Ford Focus");
            await using ServerHost host = await ServerHost.StartAsync(delayMs: 3000);

            using ClientLibrary client1 = new ClientLibrary();
            using ClientLibrary client2 = new ClientLibrary();
            await client1.ConnectAsync("127.0.0.1", host.Port);
            await client2.ConnectAsync("127.0.0.1", host.Port);

            CreateRental request1 = new CreateRental
            {
                carModel = "Ford Focus",
                customerName = "Ivan Petrov",
                fromDate = new DateTime(2026, 12, 1),
                toDate = new DateTime(2026, 12, 5),
                SimulateError = false
            };

            CreateRental request2 = new CreateRental
            {
                carModel = "Ford Focus",
                customerName = "Anna Ivanova",
                fromDate = new DateTime(2026, 12, 1),
                toDate = new DateTime(2026, 12, 5),
                SimulateError = false
            };

            Task<Response> task1 = client1.SendAsync(Operations.CreateRental, request1);
            await Task.Delay(200);
            Task<Response> task2 = client2.SendAsync(Operations.CreateRental, request2);

            Response[] responses = await Task.WhenAll(task1, task2);

            if (responses[0].Success && responses[1].Success)
            {
                throw new Exception("Синхронизация (lock) не работает! Оба клиента забронировали 1 автомобиль.");
            }

            bool isAvailable = CheckCarAvailability("Ford Focus");
            if (isAvailable) throw new Exception("Ни одна транзакция не завершилась успешно.");
        }

        private static bool CheckCarAvailability(string model)
        {
            using var connection = new SqlConnection(DatabaseHelper.ConnectionString);
            connection.Open();
            var cmd = connection.CreateCommand();
            cmd.CommandText = "SELECT IsAvailable FROM Cars WHERE Model = @model";
            cmd.Parameters.AddWithValue("@model", model);
            return Convert.ToInt32(cmd.ExecuteScalar()) == 1;
        }

        private static void ResetCarStatus(string model)
        {
            using var connection = new SqlConnection(DatabaseHelper.ConnectionString);
            connection.Open();
            var cmd = connection.CreateCommand();
            cmd.CommandText = "UPDATE Cars SET IsAvailable = 1 WHERE Model = @model";
            cmd.Parameters.AddWithValue("@model", model);
            cmd.ExecuteNonQuery();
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
            DatabaseHelper.InitializeDatabase();
            Service service = new Service { ProcessingDelayMs = delayMs };

            CancellationTokenSource cts = new CancellationTokenSource();
            ServerLibrary server = new ServerLibrary(0, service);
            Task serverTask = server.StartAsync(cts.Token);

            for (int i = 0; i < 40 && server.Port == 0; i++) await Task.Delay(50);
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
            try { await serverTask.WaitAsync(TimeSpan.FromSeconds(2)); } catch { }
            cts.Dispose();
        }
    }
}