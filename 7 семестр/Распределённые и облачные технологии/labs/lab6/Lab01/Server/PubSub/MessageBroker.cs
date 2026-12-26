using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Collections.Concurrent;

namespace Server.PubSub
{
    public class MessageBroker
    {
        public string BrokerName { get; }
        //словарь подписок
        private readonly ConcurrentDictionary<string, List<ISubscriber>> _subscriptions = new();

        public MessageBroker(string name = "MainBroker")
        {
            BrokerName = name;
        }
        //регистрация подписчика
        public void Subscribe(string eventType, ISubscriber subscriber)
        {
            if (!_subscriptions.ContainsKey(eventType))
            {
                _subscriptions[eventType] = new List<ISubscriber>();
            }
            _subscriptions[eventType].Add(subscriber);
            Console.WriteLine($"[BROKER '{BrokerName}'] {subscriber.Name} подписался на {eventType}");
        }
        //прием события и маршрутизация
        public async Task RouteEventAsync(Event domainEvent)
        {
            Console.WriteLine($"[BROKER '{BrokerName}'] Получено событие: {domainEvent}");

            if (!_subscriptions.ContainsKey(domainEvent.EventType) || !_subscriptions[domainEvent.EventType].Any())
            {
                Console.WriteLine($"[BROKER '{BrokerName}'] Нет подписчиков для события {domainEvent.EventType}. Событие проигнорировано.");
                return;
            }

            var subscribers = _subscriptions[domainEvent.EventType];

           
            var tasks = subscribers.Select(sub => DeliverWithRetryAsync(sub, domainEvent));
            await Task.WhenAll(tasks);
        }

        private async Task DeliverWithRetryAsync(ISubscriber subscriber, Event domainEvent)
        {
            int maxAttempts = 3; 

            for (int attempt = 1; attempt <= maxAttempts; attempt++)
            {
                try
                {
                    Console.WriteLine($"[BROKER '{BrokerName}'] Отправка {domainEvent.EventType} подписчику {subscriber.Name} (Попытка {attempt})...");
                    await subscriber.HandleEventAsync(domainEvent);
                    Console.WriteLine($"[BROKER '{BrokerName}'] {subscriber.Name} УСПЕШНО обработал {domainEvent.EventType}.");
                    return; 
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"[BROKER '{BrokerName}'] ОШИБКА у {subscriber.Name}: {ex.Message}");
                    if (attempt == maxAttempts)
                    {
                        Console.WriteLine($"[BROKER '{BrokerName}'] {subscriber.Name} недоступен. Событие отброшено после {maxAttempts} попыток.");
                    }
                    else
                    {
                        await Task.Delay(1000); 
                    }
                }
            }
        }
    }
}
