using System.Collections.Generic;
using System;

public class VideoCard
{
    public string Manufacturer { get; }
    public string SerialNumber { get; }
    public string Model { get; }
    public int VRAM { get; } 
    public int CoreClock { get; } 

    public VideoCard(string manufacturer, string serialNumber, string model, int vram, int coreClock)
    {
        Manufacturer = manufacturer;
        SerialNumber = serialNumber;
        Model = model;
        VRAM = vram;
        CoreClock = coreClock;
    }

    public override string ToString()
    {
        return $"{Model} {VRAM} VRAM , {CoreClock}";
    }
}

public static class VideoCardGenerator
{
    public static IEnumerable<VideoCard> GenerateIntelVideoCards(int count)
    {
        string manufacturer = "Intel";
        Random random = new Random();

        for (int i = 0; i < count; i++)
        {
            yield return new VideoCard(
                manufacturer,
                GenerateSerialNumber(),
                $"Intel  {i + 1}",
                random.Next(256, 8192), 
                random.Next(500, 2000)  
            );
        }
    }

    public static IEnumerable<VideoCard> GenerateAMDVideoCards(int count)
    {
        string manufacturer = "AMD";
        Random random = new Random();

        for (int i = 0; i < count; i++)
        {
            yield return new VideoCard(
                manufacturer,
                GenerateSerialNumber(),
                $"AMD  {i + 1}",
                random.Next(256, 8192),
                random.Next(500, 2000)
            );
        }
    }

    public static IEnumerable<VideoCard> GenerateNvidiaVideoCards(int count)
    {
        string manufacturer = "Nvidia";
        Random random = new Random();

        for (int i = 0; i < count; i++)
        {
            yield return new VideoCard(
                manufacturer,
                GenerateSerialNumber(),
                $"Nvidia {i + 1}",
                random.Next(256, 8192),
                random.Next(500, 2000)
            );
        }
    }

    private static string GenerateSerialNumber()
    {
        return Guid.NewGuid().ToString();
    }
}
