using Lab_9_NET;
using System;
using System.Collections.ObjectModel;
using System.Collections.Specialized;

namespace Lab_8_NET
{
    public class MainClass
    {
        public static void Main()
        {
            // Создаем экземпляры класса Software
            Software software1 = new Software("Прикладное", 30); // Тип ПО: "Прикладное", цена: 30
            Software software2 = new Software("Прикладное", 25);
            Software software3 = new Software("Прикладное", 40);
            Software software4 = new Software("Системное", 100); // Тип ПО: "Системное", цена: 100
            Software software5 = new Software("Прикладное", 5);

            // Создаем экземпляр обобщенной коллекции MyCollection
            MyCollection<Software> myCollection = new();
            myCollection.Add(software1); // Добавляем элементы
            myCollection.Add(software2);
            myCollection.Add(software3);
            myCollection.Add(software4);
            myCollection.Add(software5);

            // Выводим элементы коллекции на экран
            myCollection.Print(0);
            myCollection.Print(1);
            myCollection.Print(2);
            myCollection.Print(3);
            myCollection.Print(4);

            // Вывод количества элементов в коллекции
            Console.WriteLine($"Кол-во элементов: {myCollection.Count}");

            // Удаляем один элемент и снова выводим количество
            myCollection.Remove(software2);
            Console.WriteLine($"Кол-во элементов: {myCollection.Count}");

            // Повторный вывод элементов коллекции
            myCollection.Print(0);
            myCollection.Print(1);
            myCollection.Print(2);
            myCollection.Print(3);

            // Обрабатываем попытку доступа к несуществующему индексу
            try
            {
                myCollection.Print(99);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Исключение: {ex.Message}");
            }

            // --- Задача 2: Работа с SortedList ---

            // Создаем отсортированный список
            SortedList<int, string> intSortedList = new SortedList<int, string>();
            intSortedList.Add(2, "Белодед");             // Ключ 2, значение "Белодед"
            intSortedList.Add(999_999, "Микроволновка"); // Ключ 999999, значение "Микроволновка"
            intSortedList.Add(78, "Помидор");            // Ключ 78, значение "Помидор"
            intSortedList.Add(16, "Танк");               // Ключ 16, значение "Танк"

            // Проверяем индексы ключей
            Console.WriteLine($"IndexOfKey(6): {intSortedList.IndexOfKey(6)}"); // Возвращает -1, ключ не найден
            Console.WriteLine($"IndexOfKey(16): {intSortedList.IndexOfKey(78)}"); // Индекс 2, ключ 78

            // Проверяем наличие ключей и выводим соответствующее значение
            Console.Write("Введите ключ для поиска: ");
            int key = Convert.ToInt32(Console.ReadLine());
            if (intSortedList.ContainsKey(key))
            {
                Console.WriteLine("\t-KEY-\t-VALUE-");
                Console.WriteLine($"\t {key}\t {intSortedList[key]}");
            }
            else
            {
                Console.WriteLine("Данных с таким ключом нет.");
            }

            // Удаляем элементы по ключу и индексу
            intSortedList.Remove(16);                      // Удаляет элемент с ключом 16
            intSortedList.RemoveAt(intSortedList.IndexOfKey(78)); // Удаляет элемент с индексом 2

            // Повторная проверка на наличие ключа
            Console.Write("Введите ключ для поиска: ");
            key = Convert.ToInt32(Console.ReadLine());
            if (intSortedList.ContainsKey(key))
            {
                Console.WriteLine("\t-KEY-\t-VALUE-");
                Console.WriteLine($"\t {key}\t {intSortedList[key]}");
            }
            else
            {
                Console.WriteLine("Данных с таким ключом нет.");
            }

            // Вывод текущего количества элементов
            Console.WriteLine($"Кол-во элементов: {intSortedList.Count}");

            // --- Работа со списком чисел ---
            List<int> intList = new List<int>(new int[] { 1, 2, 3, 4, 5, 6, 7, 8, 9 }); // Создаем список чисел
            intList.Add(88);                          // Добавляем 88 в конец списка
            intList.AddRange(new int[] { 48, 66, 79 }); // Добавляем массив в конец
            intList.AddRange(new List<int>(new int[] { 33, 43, 99 })); // Добавляем еще список
            intList.Insert(0, 656);                   // Вставляем 656 в начало
            intList.InsertRange(1, new int[] { 777, 432 }); // Вставляем массив начиная с индекса 1
            intList.InsertRange(5, new List<int>(new int[] { 12, 555 })); // Вставляем список на позицию 5

            // Вывод элементов списка
            foreach (int item in intList)
                Console.WriteLine($"|---------- \t{item}");

            Console.WriteLine($"\n|---------- Task3 ----------|");

            // --- Задача 3: Работа с ObservableCollection ---

            ObservableCollection<Software> softwares = new ObservableCollection<Software>();
            softwares.Add(software1);
            softwares.Add(software2);
            softwares.Add(software3);
            softwares.Add(software4);
            softwares.Add(software5);

            // Подписываемся на событие изменения коллекции
            softwares.CollectionChanged += softwares_CollectionChanged;

            // Добавляем новый элемент
            softwares.Add(new Software("ПО1ТЕСТ", 45));

            // Удаляем элемент
            softwares.RemoveAt(1);

            // Заменяем элемент
            softwares[0] = new Software("ПО2ТЕСТ", 33);

            // Выводим текущий список ПО
            Console.WriteLine("\nСписок ПО:");
            foreach (var software in softwares)
            {
                software.Print();
            }

            // Обработчик события изменения коллекции
            void softwares_CollectionChanged(object? sender, NotifyCollectionChangedEventArgs e)
            {
                switch (e.Action)
                {
                    case NotifyCollectionChangedAction.Add: // При добавлении элемента
                        if (e.NewItems?[0] is Software newSoftware)
                            Console.WriteLine($"Добавлено новое ПО: \"{newSoftware.TypeOfSoftware}\"");
                        break;
                    case NotifyCollectionChangedAction.Remove: // При удалении элемента
                        if (e.OldItems?[0] is Software oldSoftware)
                            Console.WriteLine($"Удалено ПО: \"{oldSoftware.TypeOfSoftware}\"");
                        break;
                    case NotifyCollectionChangedAction.Replace: // При замене элемента
                        if ((e.NewItems?[0] is Software replacingSoftware) &&
                            (e.OldItems?[0] is Software replacedSoftware))
                            Console.WriteLine($"ПО \"{replacedSoftware.TypeOfSoftware}\" заменено на ПО \"{replacingSoftware.TypeOfSoftware}\"");
                        break;
                }
            }
        }
    }
}
