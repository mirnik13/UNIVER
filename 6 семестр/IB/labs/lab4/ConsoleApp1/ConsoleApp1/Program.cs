using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;

class Program
{
    // Алфавит русского языка
    static string alphabet = "абвгдеёжзийклмнопрстуфхцчшщъыьэюя";

    static void Main(string[] args)
    {
        string inputPath = "input.txt";
        // Проверяем наличие файла. Если его нет - создаем из 15000 символов 'а'
        if (!File.Exists(inputPath))
        {
            File.WriteAllText(inputPath, new string('а', 15000));
        }

        string fullText = File.ReadAllText(inputPath).ToLower();
        // Оставляем только русские буквы для корректности шифров
        string plaintext = new string(fullText.Where(c => alphabet.Contains(c) || char.IsWhiteSpace(c)).ToArray());

        string surname = "мирон";
        Console.OutputEncoding = Encoding.UTF8;

        Console.WriteLine("=== ЛАБОРАТОРНАЯ РАБОТА №2: ИССЛЕДОВАНИЕ ШИФРОВ ПОДСТАНОВКИ ===");
        Console.WriteLine($"Общая длина текста: {plaintext.Length} символов.\n");

        // 1. АНАЛИЗ ГИСТОГРАММ (для всего текста)
        var histOriginal = GenerateFrequencyHistogram(plaintext);
        string encryptedPort = PortaEncrypt(plaintext);
        string encryptedKCaesar = KeywordCaesarEncrypt(plaintext, surname);

        // Теперь здесь не будет ошибки, так как есть два метода PrintHistogram
        PrintHistogram(histOriginal, "ЧАСТОТА СИМВОЛОВ: ИСХОДНЫЙ ТЕКСТ");
        PrintHistogram(GeneratePortaFrequency(encryptedPort), "ЧАСТОТА СИМВОЛОВ: ШИФР ПОРТЫ (КОДЫ)");
        PrintHistogram(GenerateFrequencyHistogram(encryptedKCaesar), "ЧАСТОТА СИМВОЛОВ: ШИФР ЦЕЗАРЯ");

        // 2. СБОР ДАННЫХ ДЛЯ ГРАФИКОВ (Зависимость времени от размера)
        int[] sizes = { 6000, 8000, 10000, 12000 };
        int iterations = 100; // 100 прогонов для получения измеримых мс

        Console.WriteLine("\n" + new string('=', 75));
        Console.WriteLine("{0,-10} | {1,-13} | {2,-13} | {3,-13} | {4,-13}", "Размер", "Цезарь_Ш(мс)", "Цезарь_Р(мс)", "Порта_Ш(мс)", "Порта_Р(мс)");
        Console.WriteLine(new string('-', 75));

        foreach (int size in sizes)
        {
            if (plaintext.Length < size) continue;

            string subText = plaintext.Substring(0, size);

            // Замеры Цезаря
            long tCeasEnc = MeasureExecutionTime(() => {
                for (int i = 0; i < iterations; i++) KeywordCaesarEncrypt(subText, surname);
            });
            long tCeasDec = MeasureExecutionTime(() => {
                string enc = KeywordCaesarEncrypt(subText, surname);
                for (int i = 0; i < iterations; i++) KeywordCaesarDecrypt(enc, surname);
            });

            // Замеры Порты
            long tPortEnc = MeasureExecutionTime(() => {
                for (int i = 0; i < iterations; i++) PortaEncrypt(subText);
            });
            long tPortDec = MeasureExecutionTime(() => {
                string enc = PortaEncrypt(subText);
                for (int i = 0; i < iterations; i++) PortaDecrypt(enc);
            });

            Console.WriteLine("{0,-10} | {1,-13} | {2,-13} | {3,-13} | {4,-13}", size, tCeasEnc, tCeasDec, tPortEnc, tPortDec);
        }
        Console.WriteLine(new string('=', 75));

        // 3. ДАННЫЕ ДЛЯ EXCEL
        PrintPortaForExcel(GeneratePortaFrequency(encryptedPort));
        PrintForExcel(histOriginal, "Исходный");
        PrintForExcel(GenerateFrequencyHistogram(encryptedKCaesar), "Цезарь");

        Console.WriteLine("\nГотово. Используйте таблицу выше для построения графиков в Python/Excel.");
        Console.ReadKey();
    }

    #region Логика шифрования
    public static string PortaEncrypt(string text)
    {
        string filtered = new string(text.Where(c => alphabet.Contains(c)).ToArray());
        if (filtered.Length % 2 != 0) filtered += "а";

        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < filtered.Length; i += 2)
        {
            int row = alphabet.IndexOf(filtered[i]);
            int col = alphabet.IndexOf(filtered[i + 1]);
            int code = row * 33 + col + 1;
            sb.Append(code.ToString("D3") + " ");
        }
        return sb.ToString().Trim();
    }

    public static string PortaDecrypt(string cipher)
    {
        string[] codes = cipher.Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries);
        StringBuilder sb = new StringBuilder();
        foreach (var s in codes)
        {
            int code = int.Parse(s) - 1;
            int row = code / 33;
            int col = code % 33;
            sb.Append(alphabet[row]);
            sb.Append(alphabet[col]);
        }
        return sb.ToString();
    }

    public static string KeywordCaesarEncrypt(string text, string key)
    {
        string subAlphabet = CreateSubstitutionAlphabet(key);
        StringBuilder sb = new StringBuilder();
        foreach (char c in text)
        {
            int idx = alphabet.IndexOf(c);
            if (idx != -1) sb.Append(subAlphabet[idx]);
            else sb.Append(c);
        }
        return sb.ToString();
    }

    public static string KeywordCaesarDecrypt(string text, string key)
    {
        string subAlphabet = CreateSubstitutionAlphabet(key);
        StringBuilder sb = new StringBuilder();
        foreach (char c in text)
        {
            int idx = subAlphabet.IndexOf(c);
            if (idx != -1) sb.Append(alphabet[idx]);
            else sb.Append(c);
        }
        return sb.ToString();
    }

    private static string CreateSubstitutionAlphabet(string key)
    {
        key = new string(key.ToLower().Distinct().Where(c => alphabet.Contains(c)).ToArray());
        string remaining = new string(alphabet.Where(c => !key.Contains(c)).ToArray());
        return key + remaining;
    }
    #endregion

    #region Вспомогательные функции (Гистограммы и Время)

    // Метод для обычных букв
    public static void PrintHistogram(Dictionary<char, int> histogram, string title)
    {
        Console.WriteLine($"\n--- {title} ---");
        int total = histogram.Values.Sum();
        foreach (var entry in histogram.OrderBy(x => x.Key))
        {
            double perc = (double)entry.Value / total * 100;
            Console.WriteLine($" Стр '{entry.Key}': {entry.Value,5} раз | {perc,5:F2}%");
        }
    }

    // Перегрузка метода для числовых кодов Порты (исправляет ошибку CS1503)
    public static void PrintHistogram(Dictionary<string, int> histogram, string title)
    {
        Console.WriteLine($"\n--- {title} (фрагмент) ---");
        int total = histogram.Values.Sum();
        // Выводим только первые 15 кодов, чтобы не перегружать консоль
        foreach (var entry in histogram.OrderBy(x => x.Key).Take(15))
        {
            double perc = (double)entry.Value / total * 100;
            Console.WriteLine($" Код '{entry.Key}': {entry.Value,5} раз | {perc,5:F2}%");
        }
        Console.WriteLine("... (выведено 15 кодов из " + histogram.Count + ")");
    }

    public static Dictionary<char, int> GenerateFrequencyHistogram(string text)
    {
        var histogram = new Dictionary<char, int>();
        foreach (char c in text)
        {
            if (char.IsWhiteSpace(c)) continue;
            if (histogram.ContainsKey(c)) histogram[c]++;
            else histogram[c] = 1;
        }
        return histogram;
    }

    public static Dictionary<string, int> GeneratePortaFrequency(string ciphertext)
    {
        var freq = new Dictionary<string, int>();
        string[] codes = ciphertext.Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries);
        foreach (var code in codes)
        {
            if (freq.ContainsKey(code)) freq[code]++;
            else freq[code] = 1;
        }
        return freq;
    }

    public static long MeasureExecutionTime(Action action)
    {
        var watch = System.Diagnostics.Stopwatch.StartNew();
        action();
        watch.Stop();
        return watch.ElapsedMilliseconds;
    }

    public static void PrintForExcel(Dictionary<char, int> histogram, string title)
    {
        Console.WriteLine($"\n--- ДАННЫЕ ДЛЯ EXCEL: {title} ---");
        foreach (var entry in histogram.OrderBy(x => x.Key))
            Console.WriteLine($"{entry.Key};{entry.Value}");
    }

    public static void PrintPortaForExcel(Dictionary<string, int> histogram)
    {
        Console.WriteLine("\n--- ДАННЫЕ ДЛЯ EXCEL: ШИФР ПОРТЫ ---");
        foreach (var entry in histogram.OrderBy(x => x.Key))
            Console.WriteLine($"{entry.Key};{entry.Value}");
    }
    #endregion
}