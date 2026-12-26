using System.Collections.Concurrent;
using Contracts;
using Server.Events;

namespace Server
{
    public class Service
    {
        internal List<Car> cars = new List<Car>();
        internal List<Location> locations = new List<Location>();
        internal List<Customer> customers = new List<Customer>();
        internal List<Payment> payments = new List<Payment>();
        internal List<Rental> rentals = new List<Rental>();

        public int ProcessingDelayMs { get; set; } = 10_000;

        private readonly object _syncLock = new object();

        public ConcurrentQueue<ProcessingLogEntry> ProcessingLog { get; } = new();
        public event Action<LibraryEvent>? EventOccurred;

        private void CreateEvent(string name, string message)
        {
            EventOccurred?.Invoke(new LibraryEvent(name, message));
        }

        public void LogProcessing(string clientId, string operation, string phase, string? taskId = null)
        {
            ProcessingLogEntry entry = new ProcessingLogEntry
            {
                Time = DateTime.Now,
                ClientId = clientId,
                Operation = operation,
                Phase = phase,
                TaskId = taskId ?? Task.CurrentId?.ToString() ?? "N/A",
                ThreadId = Environment.CurrentManagedThreadId
            };
            ProcessingLog.Enqueue(entry);
            Console.WriteLine(entry.ToString());
        }

        public DateTime GetServerTime()
        {
            //искусственная задержка сервера 
            Thread.Sleep(500);
            return DateTime.UtcNow;
        }

        public Car? SearchCar(string model) =>
            cars.Find(car => car.Model.Equals(model, StringComparison.OrdinalIgnoreCase));

        public bool CustomerExists(string name) =>
            customers.Exists(c => c.Name.Equals(name, StringComparison.OrdinalIgnoreCase));

        public int CountActiveRentals(string carModel)
        {
            Car? car = SearchCar(carModel);
            if (car == null) return 0;
            return rentals.Count(r => r.Car.Id == car.Id && r.IsActive);
        }

        public async Task<int> CreateRentalAsync(
            string clientIdentifier, string customerName, string carModel, DateTime fromDate, DateTime toDate)
        {
            return await Task.Run(() =>
            {
                Car? car = SearchCar(carModel);
                Customer? customer = customers.Find(c => c.Name.Equals(customerName, StringComparison.OrdinalIgnoreCase));

                if (car == null || customer == null) return -1;

                LogProcessing(clientIdentifier, "CreateRental", "LOCK WAIT");

                //крит секция
                lock (_syncLock)
                {
                    LogProcessing(clientIdentifier, "CreateRental", "LOCK ENTERED");

                    //проверка ресурса
                    bool conflict = rentals.Exists(r =>
                        r.Car.Id == car.Id && r.IsActive && !(toDate < r.FromDate || fromDate > r.ToDate));

                    int available = conflict ? 0 : 1;
                    LogProcessing(clientIdentifier, "CreateRental", $"Available = {available}");

                    if (conflict)
                    {
                        LogProcessing(clientIdentifier, "CreateRental", "FAIL (Resource occupied)");
                        LogProcessing(clientIdentifier, "CreateRental", "UNLOCK");
                        return -1;
                    }

                    if (ProcessingDelayMs > 0)
                    {
                        Thread.Sleep(ProcessingDelayMs);
                    }

                    //изменение ресурса
                    Rental rental = new Rental(car, customer, fromDate, toDate);
                    rentals.Add(rental);

                    LogProcessing(clientIdentifier, "CreateRental", "SUCCESS");
                    LogProcessing(clientIdentifier, "CreateRental", "UNLOCK");
                    return rental.Id;
                }
            });
        }

        public bool CancelRental(int rentalId)
        {
            Rental? rental = rentals.Find(r => r.Id == rentalId && r.IsActive);
            if (rental == null) return false;
            rental.IsActive = false;
            return true;
        }

        public bool ReturnCar(int rentalId)
        {
            Rental? rental = rentals.Find(r => r.Id == rentalId && r.IsActive);
            if (rental == null) return false;
            rental.IsActive = false;
            return true;
        }

        public void InitializeTestData()
        {
            if (cars.Count > 0) return;
            cars.Add(new Car("Toyota Corolla", "A111AA", "White", 2018));
            cars.Add(new Car("Honda Civic", "B222BB", "Black", 2020));
            cars.Add(new Car("Ford Focus", "C333CC", "Blue", 2017));
            customers.Add(new Customer("Ivan Petrov", "DL123456"));
            customers.Add(new Customer("Anna Ivanova", "DL987654"));
            locations.Add(new Location("Central", "Main St. 1"));
        }
    }
}