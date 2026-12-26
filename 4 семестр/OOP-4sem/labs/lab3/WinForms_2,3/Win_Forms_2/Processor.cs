using System;
using System.Collections;
using System.Collections.Generic;
using System.Drawing;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Windows.Forms;
using Win_Forms;

namespace WinForms
{
    public class Processor
    {
        public string Manufacturer { get; }

        private string SerialNumber { get; }

        public string Model { get; }

        public int CountOfCores { get; }

        public int Frequency { get; }

        private int MaxFrequency { get; }

        private ArchitectureWidth ArchitectureWidth { get; }

        private (int L1, int L2, int L3) SizeOfCache { get; }

        [GreaterThan(4096, ErrorMessage = "Размер кеша должен превышать 4096кб")]
        public int TotalSizeOfCache
        {
            get
            {
                return GetTotalCacheSize();
            }

            set
            {
                TotalSizeOfCache = value;
            }
        }


        public Processor(string manufacturer, string serialNumber, string model,
            int countOfCores, int frequency, int maxFrequency,
            ArchitectureWidth architectureWidth, (int, int, int) sizeOfCache)
        {
            Manufacturer = manufacturer;
            SerialNumber = serialNumber;
            Model = model;
            CountOfCores = countOfCores;
            Frequency = frequency;
            ArchitectureWidth = architectureWidth;
            SizeOfCache = sizeOfCache;
            MaxFrequency = maxFrequency;
        }

        public override string ToString()
        {
            return $"{Model}, Cores: {CountOfCores}, Frequency: {Frequency} Hz, Max Frequency: {MaxFrequency} Hz, Architecture: {ArchitectureWidth}, Cache: L1={SizeOfCache.L1} KB, L2={SizeOfCache.L2} KB, L3={SizeOfCache.L3} KB), SerialNumber : {SerialNumber}";
        }


        public static class ProcessorGenerator
        {
            public static IEnumerable<Processor> GenerateIntelProcessors(int count)
            {
                string manufacturer = "Intel";
                Random random = new Random();

                for (int i = 0; i < count; i++)
                {
                    yield return new Processor(
                        manufacturer,
                        GenerateSerialNumber(),
                        $"Intel Processor {i + 1}",
                        random.Next(2, 8), 
                        random.Next(2000, 4000),
                        random.Next(4000, 6000),
                        ArchitectureWidth.x64,
                        (random.Next(32, 256), random.Next(256, 1024), random.Next(4096, 16384))
                    );
                }
            }

            public static IEnumerable<Processor> GenerateAMDProcessors(int count)
            {
                string manufacturer = "AMD";
                Random random = new Random();

                for (int i = 0; i < count; i++)
                {
                    yield return new Processor(
                        manufacturer,
                        GenerateSerialNumber(),
                        $"AMD Processor {i + 1}",
                        random.Next(2, 8),
                        random.Next(2000, 4000),
                        random.Next(4000, 6000),
                        ArchitectureWidth.x64,
                        (random.Next(32, 256), random.Next(256, 1024), random.Next(4096, 16384))
                    );
                }
            }

            private static string GenerateSerialNumber()
            {
                return Guid.NewGuid().ToString();
            }


            
        }


        private int GetTotalCacheSize()
        {
            return SizeOfCache.L1 + SizeOfCache.L2 + SizeOfCache.L3;
        }

        public static explicit operator Processor(CheckedListBox.CheckedItemCollection v)
        {
            throw new NotImplementedException();
        }
    }

}
