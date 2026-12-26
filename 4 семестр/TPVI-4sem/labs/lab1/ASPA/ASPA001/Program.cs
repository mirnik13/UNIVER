using Microsoft.AspNetCore.HttpLogging;
using Microsoft.Extensions.DependencyInjection;

internal class Program
{
    private static void Main(string[] args)
    {
        var builder = WebApplication.CreateBuilder(args);

        builder.Services.AddHttpLogging(o =>
        {
            o.LoggingFields = HttpLoggingFields.RequestMethod | //request метод
                              HttpLoggingFields.RequestPath |   //request url
                              HttpLoggingFields.ResponseStatusCode;// response status
        }
        );

        builder.Logging.AddFilter("Microsoft.AspNetCore.HttpLogging", LogLevel.Information); //фильтр сообщений
        var app = builder.Build();//создаём экземпляр WebApplication


        app.UseHttpLogging(); // middleware: вывод в журнал


        app.MapGet("/", () => "Моё первое ASPA"); //задаём конечную точку



        app.Run();//запускаем web-приложение
    }
}