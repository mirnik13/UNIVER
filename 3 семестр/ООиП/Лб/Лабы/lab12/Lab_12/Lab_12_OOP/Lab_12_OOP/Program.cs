using System;
using System.IO;
using System.Reflection;
using System.Text;

namespace Lab_12_OOP
{
    public class MainClass
    {
        public static void Main()
        {
            SAADiskInfo.AboutDisk();

            SAAFileInfo.AboutFile("E:\\for_12_oop.txt");
            Console.WriteLine("-------------------------------------");


            Console.WriteLine("---------------Dir----------------");
            SAADirInfo.AboutDir(@"C:\Program Files");
            Console.WriteLine("-------------------------------------");
            SAADirInfo.AboutDir(@"E:\Универ\3 семестр\ООиП\Лб\Лабы\lab12");


            SAAFileManager.FileManagment();
            SAAFileManager.XXXFiles(@"E:\Универ\3 семестр\ООиП\Лб\Лабы\lab12\Lab_12\dirWithExtensions", ".txt");
            SAAFileManager.XXXFilesZIP();

            //

            Console.WriteLine("Выберите нужную информацию:\n1 - DiskInfo\n2 - FileInfo\n3 - DirInfo\n4 - Посчитаь кол-во записей");
            int choice = Convert.ToInt32(Console.ReadLine());
            switch (choice)
            {
                case 1:
                    using (StreamReader reader = new StreamReader(@"E:\Универ\3 семестр\ООиП\Лб\Лабы\lab12\Lab_12\KMOlogfile.txt"))
                    {
                        Console.WriteLine("|-------DiskInfo-------|");
                        string? line;
                        while ((line = reader.ReadLine()) != null)
                            if (line == "|-------DiskInfo-------|")
                            {
                                while (line != "|-------FileInfo-------|")
                                {
                                    line = reader.ReadLine();
                                    Console.WriteLine(line);
                                }
                                break;
                            }
                    }
                    break;
                case 2:
                    using (StreamReader reader = new StreamReader(@"E:\Универ\3 семестр\ООиП\Лб\Лабы\lab12\Lab_12\KMOlogfile.txt"))
                    {
                        Console.WriteLine("|-------FileInfo-------|");
                        string? line;
                        while ((line = reader.ReadLine()) != null)
                            if (line == "|-------FileInfo-------|")
                            {
                                while (line != "|-------DirInfo-------|")
                                {
                                    line = reader.ReadLine();
                                    Console.WriteLine(line);
                                }
                                break;
                            }
                    }
                    break;
                case 3:
                    using (StreamReader reader = new StreamReader(@"E:\Универ\3 семестр\ООиП\Лб\Лабы\lab12\Lab_12\KMOlogfile.txt"))
                    {
                        Console.WriteLine("|-------DirInfo-------|");
                        string? line;
                        while ((line = reader.ReadLine()) != null)
                            if (line == "|-------DirInfo-------|")
                            {
                                while ((line = reader.ReadLine()) != null)
                                    Console.WriteLine(line);
                                break;
                            }
                    }
                    break;
                case 4:
                    using (StreamReader reader = new StreamReader(@"E:\Универ\3 семестр\ООиП\Лб\Лабы\lab12\Lab_12\KMOlogfile.txt"))
                    {
                        string? line;
                        int k = 0;
                        while ((line = reader.ReadLine()) != null)
                            k++;
                        Console.WriteLine($"Количество записей: {k}");
                    }
                    break;
                default:
                    Console.WriteLine("Неверный вариант. До связи");
                    break;
            }
        }
    }
}