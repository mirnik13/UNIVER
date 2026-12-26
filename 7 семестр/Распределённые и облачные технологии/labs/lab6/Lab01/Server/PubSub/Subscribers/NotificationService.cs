using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Server.PubSub.Subscribers
{
    public class NotificationSubscriber : ISubscriber
    {
        public string Name => "NotificationService";
        //имитация отказа подписчика
        public bool IsBroken { get; set; } = false;

        public async Task HandleEventAsync(Event domainEvent)
        {
            if (IsBroken) throw new Exception("Сервис отправки СМС упал");

            await Task.Delay(2000); 
            Console.WriteLine($"   -> [{Name}] СМС отправлено клиенту {domainEvent.EntityId}");
        }
    }
}
