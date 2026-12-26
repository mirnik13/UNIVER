
//3 задание

/*using DAL003;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

Repository.JSONFileName = "Celebrities.json";

using (IRepository repository = Repository.Create("Celebrities"))
{
    app.MapGet("/Celebrities",
        () => repository.GetAllCelebrities());

    app.MapGet("/Celebrities/{id:int}",
        (int id) => repository.GetCelebrityById(id));

    app.MapGet("/Celebrities/BySurname/{surname}",
        (string surname) => repository.GetCelebritiesBySurname(surname));

    app.MapGet("/Celebrities/PhotoPathById/{id:int}",
        (int id) => repository.GetPhotoPathById(id));

    app.MapGet("/", () => "Hello World!");
    app.Run();
}
*/


// 4 задание

/*using DAL003;
using Microsoft.Extensions.FileProviders;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

Repository.JSONFileName = "Celebrities.json";

app.UseStaticFiles(new StaticFileOptions //разрешаем доступ внутри папки
{
    FileProvider = new PhysicalFileProvider(
        Path.Combine(Directory.GetCurrentDirectory(), "Celebrities")),
    RequestPath = "/Photo"
});

using (IRepository repository = Repository.Create("Celebrities"))
{
    app.MapGet("/Celebrities", () => repository.GetAllCelebrities());

    app.MapGet("/Celebrities/{id:int}", (int id) => repository.GetCelebrityById(id));

    app.MapGet("/Celebrities/BySurname/{surname}", (string surname) => repository.GetCelebritiesBySurname(surname));

    app.MapGet("/Celebrities/PhotoPathById/{id:int}", (int id) => repository.GetPhotoPathById(id));

    app.MapGet("/", () => "Hello World!");

    app.Run();
}
*/



// 5-1 только отображение

/*using DAL003;
using Microsoft.Extensions.FileProviders;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

Repository.JSONFileName = "Celebrities.json";

var celebritiesPath = Path.Combine(Directory.GetCurrentDirectory(), "Celebrities");
var fileProvider = new PhysicalFileProvider(celebritiesPath);

app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = fileProvider,
    RequestPath = "/Celebrities/download"
});

app.UseDirectoryBrowser(new DirectoryBrowserOptions //видеть список файлов в папке через браузер
{
    FileProvider = fileProvider,
    RequestPath = "/Celebrities/download"
});

using (IRepository repository = Repository.Create("Celebrities"))
{
    app.MapGet("/Celebrities", () => repository.GetAllCelebrities());

    app.MapGet("/Celebrities/{id:int}", (int id) => repository.GetCelebrityById(id));

    app.MapGet("/Celebrities/BySurname/{surname}", (string surname) => repository.GetCelebritiesBySurname(surname));

    app.MapGet("/Celebrities/PhotoPathById/{id:int}", (int id) => repository.GetPhotoPathById(id));

    app.MapGet("/", () => "Hello World!");
    app.Run();
}

*/



// 5 - 2 доступно скачивание
/*using DAL003;
using Microsoft.Extensions.FileProviders;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

Repository.JSONFileName = "Celebrities.json";

var celebritiesPath = Path.Combine(Directory.GetCurrentDirectory(), "Celebrities");
var fileProvider = new PhysicalFileProvider(celebritiesPath);

app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = fileProvider,
    RequestPath = "/Celebrities/download",
    OnPrepareResponse = ctx => //скачивать файлы вместо их отображения
    {
        ctx.Context.Response.Headers.Append("Content-Disposition", "attachment");
    }
});

app.UseDirectoryBrowser(new DirectoryBrowserOptions
{
    FileProvider = fileProvider,
    RequestPath = "/Celebrities/download"
});

using (IRepository repository = Repository.Create("Celebrities"))
{
    app.MapGet("/Celebrities", () => repository.GetAllCelebrities());

    app.MapGet("/Celebrities/{id:int}", (int id) => repository.GetCelebrityById(id));

    app.MapGet("/Celebrities/BySurname/{surname}", (string surname) => repository.GetCelebritiesBySurname(surname));

    app.MapGet("/Celebrities/PhotoPathById/{id:int}", (int id) => repository.GetPhotoPathById(id));

    app.MapGet("/", () => "Hello World!");

    app.Run();
}
*/







// 5 задание скачивает и просматривает
using DAL003;
using Microsoft.Extensions.FileProviders;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

Repository.JSONFileName = "Celebrities.json";

var celebritiesPath = Path.Combine(Directory.GetCurrentDirectory(), "Celebrities");
var fileProvider = new PhysicalFileProvider(celebritiesPath);

app.Use(async (context, next) =>
{
    await next();
    if (context.Response.ContentType != null && context.Response.ContentType.Contains("text/html"))
    {
        string script = "<script>document.addEventListener('DOMContentLoaded', function () {" +
                        "document.querySelectorAll('a').forEach(link => {" +
                        "if (!link.href.includes('?view=true')) link.href += '?download=true';" +
                        "});" +
                        "});</script>";
        await context.Response.WriteAsync(script);
    }
});

app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = fileProvider,
    RequestPath = "/Celebrities/download",
    OnPrepareResponse = ctx =>
    {
        if (ctx.Context.Request.Query.ContainsKey("download"))
        {
            ctx.Context.Response.Headers.Append("Content-Disposition", "attachment");
        }
    }
});

app.UseDirectoryBrowser(new DirectoryBrowserOptions
{
    FileProvider = fileProvider,
    RequestPath = "/Celebrities/download"
});

using (IRepository repository = Repository.Create("Celebrities"))
{
    app.MapGet("/Celebrities", () => repository.GetAllCelebrities());

    app.MapGet("/Celebrities/{id:int}", (int id) => repository.GetCelebrityById(id));

    app.MapGet("/Celebrities/BySurname/{surname}", (string surname) => repository.GetCelebritiesBySurname(surname));

    app.MapGet("/Celebrities/PhotoPathById/{id:int}", (int id) => repository.GetPhotoPathById(id));

    app.MapGet("/", () => "Hello World!");
    app.Run();
}


