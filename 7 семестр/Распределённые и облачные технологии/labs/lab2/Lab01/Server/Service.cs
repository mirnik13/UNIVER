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

        public int ProcessingDelayMs { get; set; } = 10_000;///////

        public ConcurrentQueue<ProcessingLogEntry> ProcessingLog { get; } = new();

        public event Action<LibraryEvent>? EventOccurred;

        private void CreateEvent(string name, string message)
        {
            LibraryEvent libraryEvent = new LibraryEvent(name, message);
            EventOccurred?.Invoke(libraryEvent);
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

        public Car? SearchCar(string model)
        {
            return cars.Find(car =>
                car.Model.Equals(model, StringComparison.OrdinalIgnoreCase));
        }

        public bool CustomerExists(string name)
        {
            return customers.Exists(c =>
                c.Name.Equals(name, StringComparison.OrdinalIgnoreCase));
        }

        public int CountActiveRentals(string carModel)
        {
            Car? car = SearchCar(carModel);
            if (car == null)
            {
                return 0;
            }

            return rentals.Count(r => r.Car.Id == car.Id && r.IsActive);
        }

        public int CreateRental(string customerName, string carModel, DateTime fromDate, DateTime toDate)
        {
            return CreateRentalAsync("Client", customerName, carModel, fromDate, toDate)
                .GetAwaiter()
                .GetResult();
        }

        public async Task<int> CreateRentalAsync(
            string clientIdentifier,
            string customerName,
            string carModel,
            DateTime fromDate,
            DateTime toDate)
        {
            Car? car = SearchCar(carModel);
            Customer? customer = customers.Find(c =>
                c.Name.Equals(customerName, StringComparison.OrdinalIgnoreCase));

            if (car == null || customer == null)
            {
                return -1;
            }

            bool conflict = rentals.Exists(r =>
                r.Car.Id == car.Id &&
                r.IsActive &&
                !(toDate < r.FromDate || fromDate > r.ToDate));

            if (conflict)
            {
                CreateEvent(
                    "CarReserved",
                    $"{clientIdentifier}: {customer.Name} попытался забронировать {car.Model}, но он недоступен.");
                return -1;
            }

            if (ProcessingDelayMs > 0)
            {
                CreateEvent(
                    "DelayStart",
                    $"{clientIdentifier}: пауза {ProcessingDelayMs} мс между проверкой и бронированием {car.Model}.");
                await Task.Delay(ProcessingDelayMs);
                CreateEvent(
                    "DelayEnd",
                    $"{clientIdentifier}: пауза завершена, бронь {car.Model} будет создана без повторной проверки.");
            }

          
            Rental rental = new Rental(car, customer, fromDate, toDate);
            rentals.Add(rental);

            CreateEvent(
                "RentalCreated",
                $"{clientIdentifier}: аренда #{rental.Id} создана для {customer.Name} ({car.Model}).");

            return rental.Id;
        }

        public bool CancelRental(int rentalId)
        {
            Rental? rental = rentals.Find(r => r.Id == rentalId && r.IsActive);

            if (rental == null)
                return false;

            rental.IsActive = false;
            CreateEvent("RentalCancelled", $"Аренда #{rental.Id} отменена.");
            return true;
        }

        public bool ReturnCar(int rentalId)
        {
            Rental? rental = rentals.Find(r => r.Id == rentalId && r.IsActive);

            if (rental == null)
                return false;

            rental.IsActive = false;
            CreateEvent("CarReturned", $"Аренда #{rental.Id}: автомобиль {rental.Car.Model} возвращён.");
            return true;
        }

        public void InitializeTestData()
        {
            if (cars.Count > 0)
                return;

            cars.Add(new Car("Toyota Corolla", "A111AA", "White", 2018));
            cars.Add(new Car("Honda Civic", "B222BB", "Black", 2020));
            cars.Add(new Car("Ford Focus", "C333CC", "Blue", 2017));

            customers.Add(new Customer("Ivan Petrov", "DL123456"));
            customers.Add(new Customer("Anna Ivanova", "DL987654"));

            locations.Add(new Location("Central", "Main St. 1"));

            Console.WriteLine("Тестовые данные загружены. Свободных Toyota Corolla: 1");
        }
    }
}
