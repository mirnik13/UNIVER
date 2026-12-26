using System;
using System.Collections.Generic;
using System.Diagnostics.CodeAnalysis;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace lab1
{
    // 1 Основы CLR и .NET. Типы. Массивы, кортежи и строки 
    internal class main
    {
        static void Main()
        {

            Console.WriteLine("-----Типы-----");

            // Работа с типами данных
            int i = 52; 
            Console.WriteLine(i + "\nВведите значение типа int: ");
            i = Convert.ToInt32(Console.ReadLine());  
            Console.WriteLine(i);
            Console.WriteLine();

            // Работа с типом uint (целое без знака)
            uint ui = 33;
            Console.WriteLine(ui + "\nВведите значение типа uint: ");
            ui = Convert.ToUInt32(Console.ReadLine()); 
            Console.WriteLine(ui);
            Console.WriteLine();

            // Работа с типом short (целое со знаком, меньшее по размеру)
            short s = 30;
            Console.WriteLine(s + "\nВведите значение типа short: ");
            s = Convert.ToInt16(Console.ReadLine()); 
            Console.WriteLine(s);
            Console.WriteLine();

            // Работа с типом ushort (целое без знака, меньшее по размеру)
            ushort us = 26;
            Console.WriteLine(us + "\nВведите значение типа ushort: ");
            us = Convert.ToUInt16(Console.ReadLine()); 
            Console.WriteLine(us);
            Console.WriteLine();

            // Работа с типом long (большее целое со знаком)
            long l = 87;
            Console.WriteLine(l + "\nВведите значение типа long: ");
            l = Convert.ToInt64(Console.ReadLine());  
            Console.WriteLine(l);
            Console.WriteLine();

            // Работа с типом ulong (большее целое без знака)
            ulong ul = 68;
            Console.WriteLine(ul + "\nВведите значение типа ulong: ");
            ul = Convert.ToUInt64(Console.ReadLine());  
            Console.WriteLine(ul);
            Console.WriteLine();

            // Работа с типом byte (целое без знака, 8 бит)
            byte b = 2;
            Console.WriteLine(b + "\nВведите значение типа byte: ");
            b = Convert.ToByte(Console.ReadLine());  
            Console.WriteLine(b);
            Console.WriteLine();

            // Работа с типом sbyte (целое со знаком, 8 бит)
            sbyte sb = 5;
            Console.WriteLine(sb + "\nВведите значение типа sbyte: ");
            sb = Convert.ToSByte(Console.ReadLine());  
            Console.WriteLine(sb);
            Console.WriteLine();

            // Работа с типом float (число с плавающей точкой одинарной точности)
            float f = 2.6f;
            Console.WriteLine(f + "\nВведите значение типа float: ");
            f = Convert.ToSingle(Console.ReadLine());  
            Console.WriteLine(f);
            Console.WriteLine();

            // Работа с типом double (число с плавающей точкой двойной точности)
            double d = 5.1;
            Console.WriteLine(d + "\nВведите значение типа double: ");
            d = Convert.ToDouble(Console.ReadLine());  
            Console.WriteLine(d);
            Console.WriteLine();

            // Работа с типом decimal (десятичное число для финансовых операций)
            decimal dc = 3.65m;
            Console.WriteLine(dc + "\nВведите значение типа decimal: ");
            dc = Convert.ToDecimal(Console.ReadLine());  
            Console.WriteLine(dc);
            Console.WriteLine();

            // Работа с типом char (одиночный символ)
            char ch = 'c';
            Console.WriteLine(ch + "\nВведите значение типа char: ");
            ch = (char)Console.Read();
            Console.WriteLine(ch);
            Console.WriteLine();

            // Работа с типом string (строка)
            string str = "hello, world";
            Console.WriteLine(str + "\nВведите строку: ");
            str = Console.ReadLine();  
            Console.WriteLine(str);
            Console.WriteLine();

            // Работа с типом bool (логический тип)
            bool flag = true;
            Console.WriteLine(flag + "\nВведите значение типа bool: ");
            flag = bool.Parse(Console.ReadLine());  
            Console.WriteLine(flag + "\n\n\n");

            // Примеры неявного и явного приведения типов
            d = ui;  // Неявное приведение типа uint к double
            f = us;  // Неявное приведение типа ushort к float
            ui = ch; // Неявное приведение типа char к uint
            dc = ul; // Неявное приведение типа ulong к decimal
            ui = us; // Неявное приведение типа ushort к uint

            d = (double)f; // Явное приведение float к double
            ch = (char)i;  // Явное приведение int к char
            i = (int)l;    // Явное приведение long к int
            f = (float)d;  // Явное приведение double к float
            dc = (decimal)f; // Явное приведение float к decimal

            // Примеры упаковки и распаковки значений
            object boxedInt = i, boxedFloat = f, boxedBool = b, boxedChar = ch, boxedString = str;
            int unboxedInt = (int)boxedInt; 
            float unboxedFloat = (float)boxedFloat; 
            bool unboxedBool = (bool)boxedBool; 
            char unboxedChar = (char)boxedChar; 
            string unboxedString = (string)boxedString; 

            // Пример использования неявно типизированной переменной
            var value = 5; 
            

    
            int? nullable = null; 
            string nullableString = null; 

            Console.WriteLine("-----Строки-----");


            string literal1 = "Hello, world";
            string literal2 = "a";

            String string1 = "ab";
            String string2 = "cde";
            String string3 = "1234";

            // Сложение строк и другие операции
            String resultString = string1 + string2; // Конкатенация (сложение) строк

            resultString = String.Copy(string3); // Копирование строки

            resultString = literal1.Substring(0, 5); // Извлечение подстроки

            String[] words = literal1.Split(','); // Разделение строки на массив строк

            resultString = literal1.Insert(6, " beautiful"); // Вставка подстроки

            resultString = resultString.Remove(6, 10); // Удаление подстроки

            Console.WriteLine($"строка {string3} состоит из цифр"); // Интерполяция строк

            // Проверка на пустоту или null
            String voidString = ""; // Пустая строка
            String nullString = null; // Строка равна null

            bool nullOrEmpty = string.IsNullOrEmpty(voidString); // Проверка на пустоту или null
            nullOrEmpty = string.IsNullOrEmpty(nullString); // Повторная проверка

            // Использование StringBuilder для работы со строками
            StringBuilder strBuild = new StringBuilder(); 

            strBuild.Append("Hello,"); // Добавление строки
            strBuild.Insert(6, " world"); // Вставка подстроки
            strBuild.Remove(0, 7); // Удаление подстроки

            String result = strBuild.ToString(); 

            Console.WriteLine("-----Массивы-----");

            // Примеры работы с многомерными и зубчатыми массивами
            Random rand = new Random();
            int[,] matrix = new int[3, 4]; // Объявление двумерного массива

            for (int row = 0; row < 3; row++)
            {
                for (int col = 0; col < 4; col++)
                {
                    matrix[row, col] = rand.Next(0, 9); 
                    Console.Write(matrix[row, col] + " "); 
                }
                Console.WriteLine(); 
            }
            Console.WriteLine();

            // Примеры работы с одномерными массивами
            string[] text = { "red", "green", "yellow", "blue", "pink" }; // Одномерный массив строк
            Console.WriteLine($"Size of array: {text.Length}"); 

            foreach (var word in text) 
            {
                Console.WriteLine(word);
            }

            // Изменение значения элемента массива
            int changePosition = Convert.ToInt32(Console.Read()); // Ввод индекса для изменения
            string changingString = Console.ReadLine(); // Ввод нового значения
            text[changePosition] = changingString; // Замена элемента массива

            // Пример зубчатого массива
            double[][] array = new double[3][]; // Объявление зубчатого массива
            array[0] = new double[2];
            array[1] = new double[3];
            array[2] = new double[4];


            for (int row = 0; row < array.Length; row++)
            {
                for (int col = 0; col < array[row].Length; col++)
                {
                    array[row][col] = double.Parse(Console.ReadLine()); 
                }
            }

 
            for (int row = 0; row < array.Length; row++)
            {
                for (int col = 0; col < array[row].Length; col++)
                {
                    Console.Write(array[row][col] + " "); 
                }
                Console.WriteLine();
            }
            Console.WriteLine();

            // Пример использования неявно типизированного массива
            var array1 = new[] { 1, 4, 2, 7 };

            Console.WriteLine("-----Кортежи-----");

            // Примеры работы с кортежами
            (int, string, char, string, ulong) touple = (7, "car", 'f', "human", 147852369); 
            Console.WriteLine(touple.ToString()); 
            Console.WriteLine($"\n{touple.Item1}\n{touple.Item5}\n{touple.Item3}\n"); 

            var writer = ("Steven", "King", 75); // Пример кортежа с деструктуризацией
            var firstName = writer.Item1;
            var lastName = writer.Item2;
            var age = writer.Item3;
            Console.WriteLine($"{firstName} {lastName} {age} y.o."); 

            // Деструктуризация кортежа с использованием _
            var (_, name, _) = writer;
            Console.WriteLine(name);

            // Сравнение кортежей
            var touple1 = (1, "a");
            var touple2 = (1, "a");
            var touple3 = (1, "b");

            bool areEqual = touple1 == touple2; // Сравнение на равенство
            bool areNotEqual = touple1 != touple3; // Сравнение на неравенство


            var numbers = new[] { 1, 2, 4, 5, 7 };
            var dayOfWeek = "Friday";

            (int, int, int, char) Function(int[] arr, string stroka) 
            {
                int max = arr[0], min = arr[0], sum = 0;
                char firstLetter = stroka[0];
                foreach (var number in arr)
                {
                    if (number > max) max = number; 
                    if (number < min) min = number; 
                    sum += number; 
                }
                return (max, min, sum, firstLetter); 
            }

            var res = Function(numbers, dayOfWeek); // Вызов функции и сохранение результата

            // Примеры использования checked и unchecked для контроля переполнения
            int sum1()
            {
                int maxInt = int.MaxValue, sum;
                unchecked
                {
                    sum = maxInt + 5;  // Игнорирование переполнения
                }
                return sum;
            }

            int sum2()
            {
                int maxInt = int.MaxValue, sum;
                checked
                {
                    sum = maxInt + 17;  // Контроль переполнения, вызывает исключение
                }
                return sum;
            }

            int a = sum1();
            a = sum2(); 
        }
    }
}
