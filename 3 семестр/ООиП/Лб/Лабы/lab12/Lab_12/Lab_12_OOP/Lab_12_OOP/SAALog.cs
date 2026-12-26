using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Lab_12_OOP
{
    public class SAALog
    {

        static string logPath = @"E:\Универ\3 семестр\ООиП\Лб\Лабы\lab12\Lab_12\KMOlogfile.txt";
        static SAALog()
        {
            using (StreamWriter writerKMO = new StreamWriter(logPath, false))
                writerKMO.WriteLine(DateTime.Now);
        }
        public static void LOG(string str)
        {
            using (StreamWriter writerKMO = new StreamWriter(logPath, true))
                writerKMO.WriteLine(str);
        }
            
    }
}
