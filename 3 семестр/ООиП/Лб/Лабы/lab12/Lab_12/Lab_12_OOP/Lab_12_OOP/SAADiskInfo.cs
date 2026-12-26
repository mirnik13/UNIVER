using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Lab_12_OOP
{
    public class SAADiskInfo
    {
        public static void AboutDisk()
        {
            SAALog.LOG("|-------DiskInfo-------|");
            DriveInfo[] drives = DriveInfo.GetDrives();

            foreach (DriveInfo drive in drives)
            {
                Console.WriteLine($"Название: {drive.Name}");
                Console.WriteLine($"Тип: {drive.DriveType}");

                SAALog.LOG($"Название: {drive.Name}");
                SAALog.LOG($"Тип: {drive.DriveType}");

                if (drive.IsReady)
                {
                    Console.WriteLine($"Объем диска: {drive.TotalSize}");
                    Console.WriteLine($"Свободное пространство: {drive.TotalFreeSpace}");
                    Console.WriteLine($"Метка диска: {drive.VolumeLabel}");
                    Console.WriteLine($"Файловой системе : {drive.DriveFormat}");

                    SAALog.LOG($"Объем диска: {drive.TotalSize}");
                    SAALog.LOG($"Свободное пространство: {drive.TotalFreeSpace}");
                    SAALog.LOG($"Метка диска: {drive.VolumeLabel}");
                    SAALog.LOG($"Файловой системе : {drive.DriveFormat}");
                }
                Console.WriteLine();
            }
        }
    }
}
