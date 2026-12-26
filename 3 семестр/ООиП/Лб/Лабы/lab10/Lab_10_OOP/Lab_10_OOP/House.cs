using System;
using System.Xml.Linq;

namespace Lab_10_OOP
{
    // Класс, представляющий дом
    public class House
    {
        // Поле только для чтения, уникальный идентификатор дома
        readonly int id;

        // Поле для номера квартиры
        int apartmNumber;
        // Свойство для номера квартиры с проверкой на валидность
        public int ApartmNumber
        {
            get { return apartmNumber; }
            set
            {
                if (value < 1) // Проверка на недопустимое значение
                    Console.WriteLine("Номер квартиры не может быть отрицательным.");
                apartmNumber = value;
            }
        }

        // Поле для площади квартиры
        private double area;
        // Свойство для площади квартиры с проверкой
        public double Area
        {
            get { return area; }
            set
            {
                if (value <= 0) // Проверка на отрицательное значение
                    Console.WriteLine("Площадь не может быть отрицательной.");
                area = value;
            }
        }

        // Поле для этажа
        private int floor;
        // Свойство для этажа с проверкой
        public int Floor
        {
            get { return floor; }
            set
            {
                if (value < 1) // Проверка на недопустимое значение
                    Console.WriteLine("Этаж не может быть отрицательным");
                floor = value;
            }
        }

        // Поле для количества комнат
        private int numberOfRooms;
        // Свойство для количества комнат с проверкой
        public int NumberOfRooms
        {
            get { return numberOfRooms; }
            set
            {
                if (value < 1) // Проверка на недопустимое значение
                    Console.WriteLine("Количество комнат не может быть отрицательным.");
                else
                    numberOfRooms = value;
            }
        }

        // Поле для названия улицы
        private string? street;
        // Свойство для названия улицы
        public string? Street
        {
            get { return street; }
            set { street = value; }
        }

        // Поле для типа здания
        private string? typeOfBuilding;
        // Свойство для типа здания
        public string? TypeOfBuilding
        {
            get { return typeOfBuilding; }
            set { typeOfBuilding = value; }
        }

        // Поле для срока эксплуатации
        private int serviceLife;
        // Свойство для срока эксплуатации с проверкой
        public int ServiceLife
        {
            get { return serviceLife; }
            set
            {
                if (value < 1) // Проверка на недопустимое значение
                    Console.WriteLine("Срок эксплуатации не может быть отрицательным.");
                serviceLife = value;
            }
        }

        // Константа для стандартного срока эксплуатации
        const int standartServiceLife = 85;

        // Статическое поле для подсчета созданных объектов
        static int numberOfObjects = 0;

        // Статический метод для вывода информации о доме
        public static void showInfo(House house)
        {
            Console.WriteLine("_________________________________________________");
            Console.WriteLine("|         \t Информация о House       ");
            Console.WriteLine($"| ID: {house.id}");
            Console.WriteLine($"| Номер квартиры: {house.apartmNumber}");
            Console.WriteLine($"| Площадь: {house.area}(m\u00b2)"); // Специальный символ для м²
            Console.WriteLine($"| Этаж: {house.floor}");
            Console.WriteLine($"| Количество комнат: {house.numberOfRooms}");
            Console.WriteLine($"| Улица: {house.street}");
            Console.WriteLine($"| Тип здания: {house.typeOfBuilding}");
            Console.WriteLine($"| Срок эксплуатации: {house.serviceLife}");
            Console.WriteLine("_________________________________________________");
        }

        // Конструктор без параметров с инициализацией значений по умолчанию
        public House()
        {
            id = 483_647; // Уникальный ID по умолчанию
            apartmNumber = 302;
            area = 2.5;
            floor = 3;
            numberOfRooms = 1;
            street = "Ул.Бобруйская";
            typeOfBuilding = "Общежитие";
            serviceLife = 100;
            numberOfObjects++; // Увеличение количества созданных объектов
        }

        // Конструктор с параметрами для частичной инициализации
        public House(int y, double a, int b, string? str)
        {
            Random rnd = new Random(); // Генерация случайного ID
            id = rnd.Next(100_000, 999_999);
            apartmNumber = y; // Номер квартиры
            area = a;         // Площадь
            floor = y;        // Этаж
            numberOfRooms = b; // Количество комнат
            street = str;      // Улица
            typeOfBuilding = "Неизвестно"; // Тип здания
            serviceLife = standartServiceLife; // Стандартный срок эксплуатации
            numberOfObjects++;
        }

        // Конструктор с параметрами и значениями по умолчанию
        public House(
            int apartmNumber = 0,
            double area = 0,
            int floor = 0,
            int numberOfRooms = 0,
            string? street = "Неизвестно",
            string? typeOfBuilding = "Неизвестно",
            int serviceLife = standartServiceLife)
        {
            Random rnd = new Random(); // Генерация случайного ID
            id = rnd.Next(100_000, 999_999);
            this.apartmNumber = apartmNumber;   // Номер квартиры
            this.area = area;                   // Площадь
            this.floor = floor;                 // Этаж
            this.numberOfRooms = numberOfRooms; // Количество комнат
            this.street = street;               // Улица
            this.typeOfBuilding = typeOfBuilding; // Тип здания
            this.serviceLife = serviceLife;       // Срок эксплуатации
            numberOfObjects++;
        }
    }
}
