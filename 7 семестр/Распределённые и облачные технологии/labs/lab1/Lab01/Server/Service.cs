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

        public event Action<Events.LibraryEvent>? EventOccurred;

        private void CreateEvent(string name, string message)
        {
            Events.LibraryEvent libraryEvent = new Events.LibraryEvent(name, message);
            EventOccurred?.Invoke(libraryEvent);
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

        // Создаёт аренду и возвращает id аренды или -1 если недоступна
        public int CreateRental(string customerName, string carModel, DateTime fromDate, DateTime toDate)
        {
            Car? car = SearchCar(carModel);
            Customer? customer = customers.Find(c => c.Name.Equals(customerName, StringComparison.OrdinalIgnoreCase));

            if (car == null || customer == null)
                return -1;

            // Проверка конфликтов аренды для выбранного автомобиля
            bool conflict = rentals.Exists(r =>
                r.Car.Id == car.Id && r.IsActive &&
                !(toDate < r.FromDate || fromDate > r.ToDate));

            if (conflict)
            {
                CreateEvent("CarReserved", $"Клиент {customer.Name} попытался забронировать {car.Model}, но он недоступен.");
                return -1;
            }

            Rental rental = new Rental(car, customer, fromDate, toDate);
            rentals.Add(rental);

            CreateEvent("RentalCreated", $"Аренда #{rental.Id} создана для {customer.Name} ({car.Model}).");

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

            Car car1 = new Car("Toyota Corolla", "A111AA", "White", 2018);
            Car car2 = new Car("Honda Civic", "B222BB", "Black", 2020);
            Car car3 = new Car("Ford Focus", "C333CC", "Blue", 2017);

            cars.Add(car1);
            cars.Add(car2);
            cars.Add(car3);

            customers.Add(new Customer("Ivan Petrov", "DL123456"));
            customers.Add(new Customer("Anna Ivanova", "DL987654"));

            locations.Add(new Location("Central", "Main St. 1"));

            Console.WriteLine("Тестовые данные загружены");
        }
    }
}
