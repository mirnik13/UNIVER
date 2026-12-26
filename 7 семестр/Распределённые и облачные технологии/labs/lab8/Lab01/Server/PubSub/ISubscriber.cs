using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Server.PubSub
{
    public interface ISubscriber
    {
        string Name { get; }
        Task HandleEventAsync(Event domainEvent);
    }
}
