using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Lab_9_NET
{
    // Определение обобщенной коллекции с ограничением типа на Software
    public class MyCollection<T> : IList<T> where T : Software
    {

        readonly IList<T> _list = new List<T>();


        public T this[int index]
        {
            get => _list[index];
            set => _list[index] = value; 
        }


        public int Count => _list.Count;

        public bool IsReadOnly => _list.IsReadOnly;

        
        public void Add(T item)
        {
            _list.Add(item); 
        }

        
        public void Clear()
        {
            _list.Clear(); 
        }

        
        public bool Contains(T item)
        {
            return _list.Contains(item); 
        }


        public void CopyTo(T[] array, int arrayIndex)
        {
            _list.CopyTo(array, arrayIndex); 
        }


        public IEnumerator<T> GetEnumerator()
        {
            return _list.GetEnumerator(); 
        }


        public int IndexOf(T item)
        {
            return _list.IndexOf(item); 
        }


        public void Insert(int index, T item)
        {
            _list.Insert(index, item); // Вставляет элемент на указанный индекс
        }

        // Метод удаления указанного элемента из коллекции
        public bool Remove(T item)
        {
            return _list.Remove(item); // Удаляет элемент и возвращает true, если он был удален
        }

        // Метод удаления элемента по указанному индексу
        public void RemoveAt(int index)
        {
            _list.RemoveAt(index); // Удаляет элемент по индексу
        }

        // Реализация метода для получения перечислителя, требуемая интерфейсом IEnumerable
        IEnumerator IEnumerable.GetEnumerator()
        {
            return ((IEnumerable)_list).GetEnumerator(); // Возвращает перечислитель
        }

        // Дополнительный метод для вывода информации об элементе коллекции по индексу
        public void Print(int index)
        {
            // Вывод типа ПО
            Console.WriteLine($"Тип ПО: {_list[index].TypeOfSoftware}");
            // Вывод цены ПО
            Console.WriteLine($"Цена: {_list[index].Price}");
        }
    }
}
