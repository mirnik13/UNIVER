using Server.Events;

namespace Server
{
    internal class Program
    {
        static async Task Main()
        {
            int port = int.TryParse(Environment.GetEnvironmentVariable("SERVER_PORT") ?? "5000", out var configuredPort) && configuredPort is > 0 and <= 65535
                ? configuredPort : throw new ArgumentException("SERVER_PORT должен быть числом от 1 до 65535.");
            for (int attempt = 1; ; attempt++)
            {
                try { DatabaseHelper.InitializeDatabases(); break; }
                catch (Microsoft.Data.SqlClient.SqlException ex) when (attempt < 30)
                {
                    Console.WriteLine($"[DB] База пока недоступна ({attempt}/30): {ex.Message}");
                    await Task.Delay(TimeSpan.FromSeconds(2));
                }
            }

            Service service = new Service();
            service.EventOccurred += EventOccurredHandler;

            ServerLibrary server = new ServerLibrary(port, service);
            await server.StartAsync();
        }

        private static void EventOccurredHandler(LibraryEvent libEvent)
        {
            Console.WriteLine($"[EVENT] {libEvent.Name}: {libEvent.Message}");
        }
    }
}