using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Server.PubSub.Subscribers
{
    public class AnalyticsSubscriber : ISubscriber
    {
        public string Name => "AnalyticsService";

        public async Task HandleEventAsync(Event domainEvent)
        {
            await Task.Delay(3000); 
            Console.WriteLine($"   -> [{Name}] Обновлен дашборд аналитики. Событие: {domainEvent.EventType}");
        }
    }
}