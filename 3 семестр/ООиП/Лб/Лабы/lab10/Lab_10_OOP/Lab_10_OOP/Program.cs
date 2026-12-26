using System;
using System.Text;

namespace Lab_10_OOP
{
    public class MainClass
    {
        public static void Main()
        {
            // Задание 1: Работа с массивом месяцев
            string[] month = {  "January", "February", "March", "April", "May", "June", "July",
                                "August", "September", "October", "November", "December" };

            // Найти все месяцы с длиной имени равной заданному значению (например, 5)
            Console.WriteLine("|------------- == n -------------|");
            int n = 5;
            IEnumerable<string> selectedMonthByN = from m in month
                                                   where m.Length == n
                                                   select m;

            foreach (string selMonth in selectedMonthByN)
                Console.WriteLine(selMonth);

            // Найти месяцы, длина имени которых больше или равна 4 и содержат букву 'u'
            Console.WriteLine("|------------- n >= 4 и сожержит \"u\" -------------|");
            IEnumerable<string> selectedMonthSummerWinter = month.Where(m => m.Length >= 4 && m.ToLower().Contains('u'));
            foreach (string selMonth in selectedMonthSummerWinter)
                Console.WriteLine(selMonth);

            // Найти месяцы, соответствующие зимнему и летнему периодам
            Console.WriteLine("|------------- Winter And Summer -------------|");
            string[] winterAndSummerMonth = { "June", "July", "August", "December", "January", "February" };
            IEnumerable<string> resultMonth = month.Intersect(winterAndSummerMonth);
            foreach (string selMonth in resultMonth)
                Console.WriteLine(selMonth);

            // Сортировать месяцы в алфавитном порядке
            Console.WriteLine("|------------- Alfavit sort -------------|");
            IEnumerable<string> alfavSortMonth = from i in month
                                                 orderby i ascending
                                                 select i;
            foreach (string selMonth in alfavSortMonth)
                Console.WriteLine(selMonth);

            // Задания 2-3: Работа с объектами класса `House`
            List<House> houses = new List<House>();

            // Инициализация списка объектов класса `House`
            houses.Add(new House(78, 23.4, 7, 2, "Ул.Минская", "Квартира", 60));          // Пример объекта 1
            houses.Add(new House(51, 15.89, 5, 2, "Ул.Новосельская", "Частный дом", 120));// Пример объекта 2
            houses.Add(new House(216, 30, 2, 3, "Ул.Ленинская", "Частный дом", 135));     // Пример объекта 3
            // Пример продолжается до 20 объектов

            // Найти квартиры с заданным числом комнат
            Console.WriteLine("|------------- Список квартир, имеющих заданное число комнат -------------|");
            IEnumerable<House> selectedHousesWithRooms = from hs in houses
                                                         where hs.NumberOfRooms == 2
                                                         select hs;
            foreach (House home in selectedHousesWithRooms)
                House.showInfo(home);

            // Найти первые 5 квартир на заданной улице
            Console.WriteLine("|------------- Пять первых квартир на заданной улице заданного дома -------------|");

            string streetName = "Ул.Бобруйская";
            IEnumerable<House> fiveFirstHouses = from hs in houses
                                                 where hs.Street == streetName
                                                 select hs;

            IEnumerable<House> fiveFiveLastHouses = fiveFirstHouses.Take(5);

            foreach (House home in fiveFiveLastHouses)
                House.showInfo(home);

            // Посчитать количество квартир на заданной улице
            Console.WriteLine("|------------- Количество квартир на определенной улице -------------|");
            int countOfSortHouses = (from kv in houses
                                     where kv.Street == "Ул.Бобруйская"
                                     select kv).Count();
            Console.WriteLine(countOfSortHouses);

            // Найти квартиры с заданным числом комнат и расположением на заданном этаже
            Console.WriteLine("|------------- Список квартир, имеющих заданное число комнат и расположенных на этаже, " +
                              "который находится в заданном промежутке -------------|");
            IEnumerable<House> housesWithRoomsAndFloor = houses.Where(hs => hs.NumberOfRooms == 1 && (hs.Floor > 2 && hs.Floor < 9));
            foreach (House home in housesWithRoomsAndFloor)
                House.showInfo(home);

            // Задание 4: Использование LINQ для группировки объектов по улице
            IEnumerable<IGrouping<string, House>> unicListLINQ = from uniHome in houses
                                                                 where uniHome.NumberOfRooms > 1
                                                                 orderby uniHome.Street ascending
                                                                 group uniHome by uniHome.Street;

            foreach (var streetHome in unicListLINQ)
            {
                Console.WriteLine(streetHome.Key); // Название улицы (ключ группы)
                foreach (var Home in streetHome)
                    Console.WriteLine(Home.NumberOfRooms); // Количество комнат в доме
                Console.WriteLine();
            }

            // Проверить, все ли дома имеют срок эксплуатации более 50 лет
            bool allHasMore50Years = houses.All(hs => hs.ServiceLife > 50);
            Console.WriteLine(allHasMore50Years);

            // Выбрать первые два дома из списка
            IEnumerable<House> takeGroup = houses.Take(2);
            foreach (House home in takeGroup)
                House.showInfo(home);

            // Список уникальных названий улиц
            IEnumerable<string> streets = (from hs in houses
                                           select hs.Street).Distinct();
            Console.WriteLine("|------------------------------------------|");
            foreach (string stree in streets)
                Console.WriteLine(stree);

            // Задание 5: Демонстрация связи студентов и университетов
            Student[] students =
            {
                new Student("Лёха", "БГТУ"), new Student("Саша", "БГУ"),
                new Student("Вася", "БНТУ"), new Student("Ваня", "БГУ"),
            };

            University[] universitys =
            {
                new University("БГУ", "Python"),
                new University("БГТУ", "C#"),
                new University("БНТУ", "Java")
            };

            // Использование join для соединения коллекций студентов и университетов
            var employees = from p in students
                            join c in universitys on p.Company equals c.Title
                            select new { Name = p.Name, Company = c.Title, Language = c.Language };

            foreach (var emp in employees)
                Console.WriteLine($"{emp.Name} - {emp.Company} ({emp.Language})");
        }

        // Класс студент
        public class Student
        {
            public string Name { get; set; }
            public string Company { get; set; }

            public Student(string name, string company)
            {
                Name = name;
                Company = company;
            }
        }

        // Класс университет
        public class University
        {
            public string Title { get; set; }
            public string Language { get; set; }

            public University(string title, string language)
            {
                Title = title;
                Language = language;
            }
        }
    }
}
