using System;
using System.Linq;
using System.Numerics;

namespace MatrixNamespace
{

    public class Matrix
    {

        public int[,] Elements { get; }


        public Matrix(int[,] elements)
        {
            Elements = elements;
        }


        public int this[int row, int col]
        {
            get => Elements[row, col]; 
            set => Elements[row, col] = value; 
        }


        public static Matrix operator -(Matrix matrix, int value)
        {
            int rows = matrix.Elements.GetLength(0);
            int cols = matrix.Elements.GetLength(1); 
            int[,] result = new int[rows, cols]; 


            for (int i = 0; i < rows; i++)
            {
                for (int j = 0; j < cols; j++)
                {
                    result[i, j] = matrix.Elements[i, j] - value; 
                }
            }

            return new Matrix(result); 
        }


        public static Matrix operator ++(Matrix matrix)
        {
            int rows = matrix.Elements.GetLength(0); 
            int cols = matrix.Elements.GetLength(1); 
            int[,] result = new int[rows, cols]; 

            
            for (int i = 0; i < rows; i++)
            {
                for (int j = 0; j < cols; j++)
                {
                    result[i, j] = matrix.Elements[i, j] + 1;
                }
            }

            return new Matrix(result); 
        }


        public static bool operator !=(Matrix matrix1, Matrix matrix2)
        {
            return !(matrix1 == matrix2); 
        }


        public static bool operator ==(Matrix matrix1, Matrix matrix2)
        {
            if (ReferenceEquals(matrix1, matrix2)) return true; 
            if (matrix1 is null || matrix2 is null) return false; 

            // Сравниваем размеры матриц
            if (matrix1.Elements.GetLength(0) != matrix2.Elements.GetLength(0) ||
                matrix1.Elements.GetLength(1) != matrix2.Elements.GetLength(1))
            {
                return false; 
            }


            for (int i = 0; i < matrix1.Elements.GetLength(0); i++)
            {
                for (int j = 0; j < matrix1.Elements.GetLength(1); j++)
                {
                    if (matrix1.Elements[i, j] != matrix2.Elements[i, j])
                    {
                        return false; 
                    }
                }
            }

            return true; 
        }


        public override bool Equals(object obj)
        {
            if (obj is Matrix otherMatrix)
            {
                return this == otherMatrix; 
            }
            return false; 
        }


        public override int GetHashCode()
        {
            int hash = 0; 

            return hash; 
        }


        public static implicit operator int(Matrix matrix)
        {
            return matrix.Elements.Cast<int>().Count(item => item == 0); 
        }


        public class Production
        {
            public int Id { get; set; } 
            public string Name { get; set; } 

            
            public Production(int id, string name)
            {
                Id = id;
                Name = name;
            }
        }

        
        public class Developer
        {
            public string Nikita { get; set; } 
            public int Id { get; set; } 
            public string FIT { get; set; } 

            
            public Developer(string fullName, int id, string department)
            {
                Nikita = fullName;
                Id = id;
                FIT = department;
            }
        }
    }

    
    public static class StatisticOperation
    {
        
        public static int Sum(Matrix matrix)
        {
            return matrix.Elements.Cast<int>().Sum(); 
        }

        
        public static int DifferenceMaxMin(Matrix matrix)
        {
            var flatMatrix = matrix.Elements.Cast<int>().ToArray(); 
            return flatMatrix.Max() - flatMatrix.Min(); 
        }


        public static int CountElements(Matrix matrix)
        {
            return matrix.Elements.Length; 
        }
    }


    public static class ExtensionMethods
    {
    
        public static int SumOfIntegers(this string str)
        {
            return str.Split(new[] { ' ' }) 
                .Where(s => int.TryParse(s, out _)) 
                .Sum(s => int.Parse(s)); 
        }

        
        public static bool IsSquare(this Matrix matrix)
        {
            return matrix.Elements.GetLength(0) == matrix.Elements.GetLength(1); 
        }
    }

    
    class Program
    {
        static void Main()
        {
            
            int[,] array = { { 1, 2, 0 }, { 4, 0, 6 } };
            int[,] array2 = { { 1, 2, 0 }, { 4, 0, 6 } };

            Matrix matrix = new Matrix(array);
            Matrix.Production production = new Matrix.Production(1, "ФИТ"); 
            Matrix.Developer developer = new Matrix.Developer("Мирон", 101, "ПИ"); 

            
            Console.WriteLine("Сумма элементов матрицы: " + StatisticOperation.Sum(matrix));
            Console.WriteLine("Разница между макс. и мин.: " + StatisticOperation.DifferenceMaxMin(matrix));
            Console.WriteLine("Количество элементов: " + StatisticOperation.CountElements(matrix));

            
            Matrix subtractedMatrix = matrix - 1;
            Console.WriteLine("Матрица после вычитания 1:");
            PrintMatrix(subtractedMatrix); 

            
            Matrix incrementedMatrix = ++matrix;
            Console.WriteLine("Матрица после инкремента:");
            PrintMatrix(incrementedMatrix); 

            
            Console.WriteLine("Количество нулевых элементов: " + (int)matrix);

            Console.WriteLine("Матрица квадратная: " + matrix.IsSquare());
            
            string input = "0,20";
            Console.WriteLine("Сумма целых чисел в строке: " + input.SumOfIntegers());

            Console.WriteLine("matrix1 и matrix2 равны: " + (array != array2));
        }

        // Метод для вывода матрицы в консоль
        static void PrintMatrix(Matrix matrix)
        {
            int rows = matrix.Elements.GetLength(0); // Получаем количество строк
            int cols = matrix.Elements.GetLength(1); // Получаем количество столбцов

            // Проходим по всем элементам матрицы
            for (int i = 0; i < rows; i++)
            {
                for (int j = 0; j < cols; j++)
                {
                    Console.Write(matrix[i, j] + " "); // Выводим элемент
                }
                Console.WriteLine(); // Переход на следующую строку
            }
        }
    }
}
