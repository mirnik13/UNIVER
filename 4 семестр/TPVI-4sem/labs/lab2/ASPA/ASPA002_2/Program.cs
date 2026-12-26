using Microsoft.Extensions.FileProviders;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

DefaultFilesOptions options = new DefaultFilesOptions();
options.DefaultFileNames.Clear(); // удаляем имена файлов по умолчанию
options.DefaultFileNames.Add("Neumann.html"); // добавляем новое имя файла
app.UseDefaultFiles(options); // установка параметров;

// Изменяем имя стартовой страницы
app.UseDefaultFiles(new DefaultFilesOptions
{
    DefaultFileNames = new List<string> { "Neumann.html" }
});

// Подключаем wwwroot
app.UseStaticFiles();

// Подключаем дополнительный каталог /Picture
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(
        Path.Combine(builder.Environment.ContentRootPath, "Picture")),
    RequestPath = "/static"
});

app.Run();
