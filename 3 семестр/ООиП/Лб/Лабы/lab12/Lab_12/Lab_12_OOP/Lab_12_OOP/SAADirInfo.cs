using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Lab_12_OOP
{
    public class SAADirInfo
    {
        public static void AboutDir(string dirName)
        {
            SAALog.LOG("|-------DirInfo-------|");
            DirectoryInfo directory = new DirectoryInfo(dirName);

            if (directory.Exists)
            {
                Console.WriteLine("Подкаталоги:");
                SAALog.LOG("Подкаталоги:");
                DirectoryInfo[] dirs = directory.GetDirectories();
                foreach (DirectoryInfo dir in dirs)
                {
                    Console.WriteLine(dir.FullName);
                    SAALog.LOG(dir.FullName);
                }
                Console.WriteLine($"Количество поддиректориев: {dirs.Length}");
                Console.WriteLine();
                Console.WriteLine("Файлы:");
                SAALog.LOG($"Количество поддиректориев: {dirs.Length}");
                SAALog.LOG("\n");
                SAALog.LOG("Файлы:");
                FileInfo[] files = directory.GetFiles();
                foreach (FileInfo file in files)
                {
                    Console.WriteLine(file.FullName);
                    SAALog.LOG(file.FullName);
                }
                Console.WriteLine($"Количество файлов: {files.Length}");
                Console.WriteLine($"Дата создания директория: {Directory.GetCreationTime(dirName)}");
                Console.WriteLine($"Родительский каталог: {Directory.GetParent(dirName)}");
                SAALog.LOG($"Количество файлов: {files.Length}");
                SAALog.LOG($"Дата создания директория: {Directory.GetCreationTime(dirName)}");
                SAALog.LOG($"Родительский каталог: {Directory.GetParent(dirName)}");
            }
        }
    }
}
