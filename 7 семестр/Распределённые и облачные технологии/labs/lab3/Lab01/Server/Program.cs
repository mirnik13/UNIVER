using Server.Events;

namespace Server
{
    internal class Program
    {
        static async Task Main()
        {
            Service service = new Service();
            service.EventOccurred += EventLogger.Log;
            service.InitializeTestData();

            Console.WriteLine("¬ариант 11: аренда автомобилей. ќбщий ресурс Ч свободный автомобиль.");

            ServerLibrary server = new ServerLibrary(5000, service);
            await server.StartAsync();
        }
    }
}
