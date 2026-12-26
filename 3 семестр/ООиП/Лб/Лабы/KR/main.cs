using System;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Threading.Tasks;

namespace KR
{

    class Program
    {
        enum Days
        {
            Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday
        }

        static void Main(string[] args)
        {
            foreach (Days day in Enum.GetValues(typeof(Days)))
            {
                Console.WriteLine(day);
            }



            int[] numbers = { 1, 2, 3, 4, 5 };
            string concatenated = string.Join("", numbers);
            long result = long.Pa);

            Console.WriteLine("Объединённое число: " + result);
        }
    }

}



 
