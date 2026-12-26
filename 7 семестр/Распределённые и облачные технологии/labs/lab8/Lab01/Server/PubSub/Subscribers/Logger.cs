using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Server.PubSub.Subscribers
{
    public class LoggerSubscriber : ISubscriber
    {
        public string Name => "LoggerService";

        public async Task HandleEventAsync(Event domainEvent)
        {
            await Task.Delay(500); 
            Console.WriteLine($"   -> [{Name}] Записано в лог: {domainEvent.EventType} для ID {domainEvent.EntityId}");
        }
    }
}
