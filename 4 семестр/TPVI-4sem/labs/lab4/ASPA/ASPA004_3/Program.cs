using DAL004;
using Microsoft.AspNetCore.Diagnostics;


var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

Repository.JSONFileName = "Celebrities.json";
using (IRepository repository = Repository.Create("Celebrities"))
{
    app.UseExceptionHandler("/Celebrities/Error");
    app.MapGet("/Celebrities", () => repository.GetAllCelebrities());
    app.MapGet("/Celebrities/{id:int}", (int id) =>
    {
        Celebrity? celebrity = repository.GetCelebrityById(id);
        if (celebrity == null) throw new FoundByIdException($"Celebrity Id = {id}");
        return celebrity;
    });

    app.MapPost("/Celebrities", (Celebrity celebrity) =>
    {
        int? id = repository.AddCelebrity(celebrity);
        if (id == null)
            throw new AddCelebrityException("/Celebrities error, id == null");
        if (repository.SaveChanges() <= 0) throw new SaveException("/Celebrities error, SaveChanges() <= 0");
        return new Celebrity((int)id, celebrity.Firstname, celebrity.Surname, celebrity.PhotoPath);
    });

    app.MapFallback((HttpContext ctx) => Results.NotFound(new { error = $"path {ctx.Request.Path} not supported" }));

    app.Map("/Celebrities/Error", (HttpContext ctx) =>
    {
        Exception? ex = ctx.Features.Get<IExceptionHandlerFeature>()?.Error;
        IResult rc = Results.Problem(detail: "Panic", instance: app.Environment.EnvironmentName, title: "ASPA004", statusCode: 500);
        if (ex != null)
        {
            if (ex is DeleteCelebrityException) rc = Results.NotFound(ex.Message);
            if (ex is FoundByIdException) rc = Results.NotFound(ex.Message);
            if (ex is BadHttpRequestException) rc = Results.BadRequest(ex.Message);
            if (ex is SaveException) rc = Results.Problem(title: "ASPA004/SaveChanges", detail: ex.Message, instance: app.Environment.EnvironmentName, statusCode: 500);
            if (ex is AddCelebrityException) rc = Results.Problem(title: "ASPA004/AddCelebrity", detail: ex.Message, instance: app.Environment.EnvironmentName, statusCode: 500);
            if (ex is UpdateCelebrityException) rc = Results.Problem(title: "ASPA004/UpdateCelebrity", detail: ex.Message, instance: app.Environment.EnvironmentName, statusCode: 500);

        }
        return rc;
    });


    app.MapDelete("/Celebrities/{id:int}", (int id) =>
    {
        bool isDeleted = repository.DelCelebrityById(id);

        if (!isDeleted)
            throw new DeleteCelebrityException(Path.GetFileNameWithoutExtension(Repository.JSONFileName), id);

        return Results.Ok($"Celebrity with Id = {id} deleted");
    });

    app.MapPut("/Celebrities/{id:int}", (int id, Celebrity celebrity) =>
    {
        Celebrity? existingCelebrity = repository.GetCelebrityById(id);
        if (existingCelebrity == null)
            throw new FoundByIdException($"Celebrity with Id = {id} not found");

        var updatedCelebrity = existingCelebrity with
        {
            Firstname = celebrity.Firstname,
            Surname = celebrity.Surname,
            PhotoPath = celebrity.PhotoPath
        };

        repository.UpdCelebrityById(id, updatedCelebrity);

        if (repository.SaveChanges() <= 0)
            throw new SaveException("/Celebrities error, SaveChanges() <= 0");

        return Results.Ok(updatedCelebrity);
    });



    app.Run();
}

public class UpdateCelebrityException : Exception
{
    public UpdateCelebrityException(string message)
        : base($"UpdateCelebrity error: {message}") { }
}
public class DeleteCelebrityException : Exception
{
    public DeleteCelebrityException(string fileName, int id)
        : base($"Delete by Id:DELETE /{fileName} error, Id = {id} ") { }
}

public class FoundByIdException : Exception { public FoundByIdException(string message) : base($"Found by Id: {message}") { } };
public class SaveException : Exception { public SaveException(string message) : base($"SaveChanges error: {message}") { } };
public class AddCelebrityException : Exception { public AddCelebrityException(string message) : base($"AddCelebrityException error: {message}") { } };

