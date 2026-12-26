var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.MapGet("/aspnetcore", () => " UseWelcomePage");
app.UseWelcomePage("/aspnetcore");



app.UseDefaultFiles();  // »щет Index.html и другие стартовые файлы
app.UseStaticFiles();   // ќбслуживает статические файлы из wwwroot

app.Run();
