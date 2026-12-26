using Server.Events;

namespace Server
{
    internal class Program
    {
        static async Task Main()
        {
            DatabaseHelper.InitializeDatabases();

            Service service = new Service();
            service.EventOccurred += EventOccurredHandler;

            ServerLibrary server = new ServerLibrary(5000, service);
            await server.StartAsync();
        }

        private static void EventOccurredHandler(LibraryEvent libEvent)
        {
            Console.WriteLine($"[EVENT] {libEvent.Name}: {libEvent.Message}");
        }
    }
}