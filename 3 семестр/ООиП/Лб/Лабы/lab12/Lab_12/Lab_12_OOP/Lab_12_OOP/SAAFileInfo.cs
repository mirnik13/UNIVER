using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Lab_12_OOP
{
    public class SAAFileInfo
    {
        public static void AboutFile(string path)
        {
            SAALog.LOG("|-------FileInfo-------|");
            FileInfo fileInfo = new FileInfo(path);
            if (fileInfo.Exists)
            {
                Console.WriteLine($"Полный путь: {path}");
                Console.WriteLine($"Имя файла: {Path.GetFileNameWithoutExtension(path)}");
                Console.WriteLine($"Время создания: {fileInfo.CreationTime}");
                Console.WriteLine($"Размер: {fileInfo.Length}");
                Console.WriteLine($"Расширение: {fileInfo.Extension}");
                Console.WriteLine($"Полный путь 2: {fileInfo.DirectoryName}");
                Console.WriteLine($"Полный путь 3: {fileInfo.Directory}");

                SAALog.LOG($"Полный путь: {path}");
                SAALog.LOG($"Имя файла: {Path.GetFileNameWithoutExtension(path)}");
                SAALog.LOG($"Время создания: {fileInfo.CreationTime}");
                SAALog.LOG($"Размер: {fileInfo.Length}");
                SAALog.LOG($"Расширение: {fileInfo.Extension}");
                SAALog.LOG($"Полный путь 2: {fileInfo.DirectoryName}");
                SAALog.LOG($"Полный путь 3: {fileInfo.Directory}");
            }
        }
    }
}
