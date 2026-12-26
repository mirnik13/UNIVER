using Server.Events;

namespace Server
{
    internal class Program
    {
        static async Task Main()
        {
            var configuration = AppConfiguration.Load();
            Console.WriteLine($"[VERSION] {BuildInfo.Version}");
            Console.WriteLine($"[CONFIG] Application mode: {configuration.Mode}; Instance: {configuration.Instance}; Port: {configuration.Port}");
            using var shutdown = new CancellationTokenSource();
            Console.CancelKeyPress += (_, e) => { e.Cancel = true; shutdown.Cancel(); };
            using var termination = System.Runtime.InteropServices.PosixSignalRegistration.Create(
                System.Runtime.InteropServices.PosixSignal.SIGTERM, context => { context.Cancel = true; shutdown.Cancel(); });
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

            ServerLibrary server = new ServerLibrary(configuration.Port, service);
            await server.StartAsync(shutdown.Token);
        }

        private static void EventOccurredHandler(LibraryEvent libEvent)
        {
            Console.WriteLine($"[EVENT] {libEvent.Name}: {libEvent.Message}");
        }
    }
}
