using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Server.PubSub
{
    public class Event
    {
        public string EventType { get; }
        public int EntityId { get; }
        public DateTime Timestamp { get; }
        public string Payload { get; } 

        public Event(string eventType, int entityId, string payload = "")
        {
            EventType = eventType;
            EntityId = entityId;
            Timestamp = DateTime.UtcNow;
            Payload = payload;
        }

        public override string ToString() => $"[{EventType}] ID:{EntityId} Time:{Timestamp:HH:mm:ss.fff}";
    }
}