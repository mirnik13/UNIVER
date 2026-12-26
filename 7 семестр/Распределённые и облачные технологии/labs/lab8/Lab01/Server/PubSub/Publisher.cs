using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Server.PubSub
{
    public class Publisher
    {
        private readonly MessageBroker _broker;

        public Publisher(MessageBroker broker)
        {
            _broker = broker;
        }

        public void Publish(Event domainEvent)
        {
            Console.WriteLine($"[PUBLISHER] Публикация события {domainEvent.EventType}...");
            _ = Task.Run(() => _broker.RouteEventAsync(domainEvent));
        }
    }
}