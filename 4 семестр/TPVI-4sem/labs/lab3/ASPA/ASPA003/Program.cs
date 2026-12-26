using Microsoft.AspNetCore.DataProtection.Repositories;

Repository.JSONFileName = "Celebrities.json";
using (IRepository repository = Repository.Create("Celebrities"))
{
    App.MapGet("/Celebrities", () => repository.getAllCelebrities());
    App.MapGet("/Celebrities/{id:int}", (int id)=> repository.getCelebrityById(id));
    App.MapGet("/Celebrities/BySurname/{surname}", (string surname)=> repository.getCelebritiesBySurname(surname));
    App.Mapget("/Celebrities/PhotoPathById/{id:int}", (int id) => repository.getPhotoPathById(id));
}