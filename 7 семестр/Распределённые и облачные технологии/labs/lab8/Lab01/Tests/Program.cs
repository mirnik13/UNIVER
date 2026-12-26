using System.Diagnostics;
using System.Net.Sockets;
using System.Text.Json;
using Client;
using Contracts;
using Contracts.dataClasses;
using Server;

namespace Lab01.Tests;
internal static class Program
{
    private static int passed, failed;
    private static readonly string Host = Environment.GetEnvironmentVariable("SERVER_HOST") ?? "127.0.0.1";
    private static readonly int Port = int.Parse(Environment.GetEnvironmentVariable("SERVER_PORT") ?? "5000");
    static async Task<int> Main(string[] args)
    {
        if (args.Contains("integration")) await Integration();
        else if (args.Contains("db-down")) await DbDown();
        else if (args.Contains("persistence-create")) await PersistenceCreate();
        else if (args.Length == 2 && args[0] == "persistence-check" && int.TryParse(args[1], out var id)) await PersistenceCheck(id);
        else await Unit();
        Console.WriteLine($"Результат: успешно {passed}, ошибок {failed}");
        return failed == 0 ? 0 : 1;
    }
    private static async Task Check(string name, Func<Task> action)
    {
        try { await action(); passed++; Console.WriteLine($"[PASS] {name}"); }
        catch (Exception ex) { failed++; Console.WriteLine($"[FAIL] {name}: {ex.Message}"); }
    }
    private static void Assert(bool value, string message) { if (!value) throw new Exception(message); }
    private static Request Req(string op, object data) => new() { Operation = op, Data = JsonSerializer.SerializeToElement(data) };
    private static async Task Unit()
    {
        var handler = new RequestHandler(new Service { ProcessingDelayMs = 0 });
        await Check("Неизвестная операция", async () => Assert((await handler.HandleAsync(Req("unknown", new {}))).ErrorCode == "UNKNOWN_OPERATION", "Ожидался UNKNOWN_OPERATION"));
        await Check("Пустая модель", async () => Assert((await handler.HandleAsync(Req(Operations.SearchCar, new { model = "" }))).ErrorCode == "INVALID_DATA", "Ожидался INVALID_DATA"));
        await Check("Некорректный период аренды", async () => Assert((await handler.HandleAsync(Req(Operations.CreateRental, new { carModel = "Toyota Corolla", customerName = "Ivan Petrov", fromDate = "2026-12-10", toDate = "2026-12-01" }))).ErrorCode == "INVALID_DATA", "Ожидался INVALID_DATA"));
        await Check("Некорректный номер аренды", async () => Assert((await handler.HandleAsync(Req(Operations.ReturnCar, new { rentalId = 0 }))).ErrorCode == "INVALID_DATA", "Ожидался INVALID_DATA"));
        await Check("Недоступный сервер", async () => { using var listener = new System.Net.Sockets.TcpListener(System.Net.IPAddress.Loopback, 0); listener.Start(); int port = ((System.Net.IPEndPoint)listener.LocalEndpoint).Port; listener.Stop(); using var c = new ClientLibrary(); try { await c.ConnectAsync("127.0.0.1", port); throw new Exception("Не ожидалось подключение"); } catch (SocketException) {} });
    }
    private static async Task<ClientLibrary> Connect()
    {
        Exception? last = null;
        for (int i = 0; i < 45; i++)
        {
            var client = new ClientLibrary();
            try { await client.ConnectAsync(Host, Port); return client; }
            catch (SocketException ex) { last = ex; client.Dispose(); await Task.Delay(2000); }
        }
        throw new Exception("Сервер не стал доступен: " + last?.Message);
    }
    private static async Task DbDown() => await Check("Понятная ошибка при недоступной БД", async () => {
        using var c = await Connect();
        var r = await c.SendAsync(Operations.SearchCar, new { model = "Toyota Corolla" });
        Assert(r.ErrorCode == "DATABASE_UNAVAILABLE", $"Ожидался DATABASE_UNAVAILABLE, получено {r.ErrorCode}");
    });
    private static async Task PersistenceCreate() => await Check("Создание аренды перед перезапуском", async () => {
        using var c = await Connect();
        var r = await c.SendAsync(Operations.CreateRental, new { customerName = "Ivan Petrov", carModel = "Toyota Corolla", fromDate = "2027-01-01", toDate = "2027-01-05" });
        Assert(r.Success, r.ErrorMessage ?? "Не удалось создать аренду");
        Console.WriteLine($"СОХРАНИТЕ НОМЕР АРЕНДЫ: {r.Data!.Value.GetProperty("RentalId").GetInt32()}");
    });
    private static async Task PersistenceCheck(int id) => await Check("Данные сохранились, возврат работает", async () => {
        using var c = await Connect();
        var car = await c.SendAsync(Operations.SearchCar, new { model = "Toyota Corolla" });
        Assert(car.Success && !car.Data!.Value.GetProperty("IsAvailable").GetBoolean(), "Аренда не сохранилась");
        var r = await c.SendAsync(Operations.ReturnCar, new { rentalId = id });
        Assert(r.Success, r.ErrorMessage ?? "Не удалось вернуть автомобиль");
        car = await c.SendAsync(Operations.SearchCar, new { model = "Toyota Corolla" });
        Assert(car.Success && car.Data!.Value.GetProperty("IsAvailable").GetBoolean(), "Автомобиль не освобождён");
    });
    private static async Task Integration()
    {
        int rentalId = 0;
        await Check("Поиск, аренда, возврат и проверка доступности", async () => {
            using var c = await Connect();
            var before = await c.SendAsync(Operations.SearchCar, new { model = "Toyota Corolla" });
            Assert(before.Success && before.Data!.Value.GetProperty("IsAvailable").GetBoolean(), "Toyota должна быть свободна перед тестом");
            var created = await c.SendAsync(Operations.CreateRental, new { customerName = "Ivan Petrov", carModel = "Toyota Corolla", fromDate = "2027-01-01", toDate = "2027-01-05" });
            Assert(created.Success, created.ErrorMessage ?? "Ошибка создания аренды");
            rentalId = created.Data!.Value.GetProperty("RentalId").GetInt32();
            var occupied = await c.SendAsync(Operations.SearchCar, new { model = "Toyota Corolla" });
            Assert(occupied.Success && !occupied.Data!.Value.GetProperty("IsAvailable").GetBoolean(), "Автомобиль должен быть занят");
            var returned = await c.SendAsync(Operations.ReturnCar, new { rentalId });
            Assert(returned.Success, returned.ErrorMessage ?? "Ошибка возврата");
            var after = await c.SendAsync(Operations.SearchCar, new { model = "Toyota Corolla" });
            Assert(after.Success && after.Data!.Value.GetProperty("IsAvailable").GetBoolean(), "Автомобиль должен быть свободен");
        });
        await Check("Невалидный запрос по сети", async () => { using var c = await Connect(); var result = await c.SendAsync(Operations.SearchCar, new { model = "" }); Assert(result.ErrorCode == "INVALID_DATA", "Ожидался INVALID_DATA"); });
        await Check("Откат транзакции", async () => { using var c = await Connect(); var result = await c.SendAsync(Operations.CreateRental, new { customerName = "Ivan Petrov", carModel = "Honda Civic", fromDate = "2027-01-01", toDate = "2027-01-05", SimulateError = true }); Assert(!result.Success, "Ожидалась ошибка"); var car = await c.SendAsync(Operations.SearchCar, new { model = "Honda Civic" }); Assert(car.Success && car.Data!.Value.GetProperty("IsAvailable").GetBoolean(), "После отката автомобиль должен быть свободен"); });
        await Check("Нагрузка: 50 параллельных запросов", async () => { var sw = Stopwatch.StartNew(); var tasks = Enumerable.Range(0,50).Select(async _ => { using var c = await Connect(); var response = await c.SendAsync(Operations.SearchCar, new { model = "Toyota Corolla" }); Assert(response.Success, response.ErrorMessage ?? "Ошибка поиска"); }); await Task.WhenAll(tasks); Console.WriteLine($"50 запросов: {sw.ElapsedMilliseconds} мс"); });
    }
}
