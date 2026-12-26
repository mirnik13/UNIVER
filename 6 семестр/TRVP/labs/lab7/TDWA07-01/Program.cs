using Microsoft.Data.SqlClient;

var builder = WebApplication.CreateBuilder(args);

var app = builder.Build();

var connectionString = builder.Configuration.GetConnectionString("CelebritiesDb")
    ?? "Server=nginx-proxy,1436;User Id=sa;Password=Nik13042006!;Database=Celebrities;TrustServerCertificate=True;";

app.MapGet("/celebrities", async () =>
{
    try
    {
        await using var connection = new SqlConnection(connectionString);
        await connection.OpenAsync();

        const string sql = "SELECT Id, FullName, Nationality, ReqPhotoPath FROM Celebrities";
        await using var command = new SqlCommand(sql, connection);
        await using var reader = await command.ExecuteReaderAsync();

        var celebrities = new List<Celebrity>();
        while (await reader.ReadAsync())
        {
            celebrities.Add(new Celebrity(
                reader.GetInt32(reader.GetOrdinal("Id")),
                reader.GetString(reader.GetOrdinal("FullName")),
                reader.GetString(reader.GetOrdinal("Nationality")),
                reader.GetString(reader.GetOrdinal("ReqPhotoPath"))
            ));
        }

        return Results.Ok(celebrities);
    }
    catch (Exception ex)
    {
        return Results.Json(new { error = "Failed to fetch celebrities", details = ex.Message }, statusCode: 500);
    }
});

app.MapGet("/celebrities/{id:int}", async (int id) =>
{
    try
    {
        await using var connection = new SqlConnection(connectionString);
        await connection.OpenAsync();

        const string sql = "SELECT Id, FullName, Nationality, ReqPhotoPath FROM Celebrities WHERE Id = @Id";
        await using var command = new SqlCommand(sql, connection);
        command.Parameters.AddWithValue("@Id", id);

        await using var reader = await command.ExecuteReaderAsync();
        if (!await reader.ReadAsync())
        {
            return Results.Json(new { error = "Celebrity not found" }, statusCode: 404);
        }

        var celebrity = new Celebrity(
            reader.GetInt32(reader.GetOrdinal("Id")),
            reader.GetString(reader.GetOrdinal("FullName")),
            reader.GetString(reader.GetOrdinal("Nationality")),
            reader.GetString(reader.GetOrdinal("ReqPhotoPath"))
        );

        return Results.Ok(celebrity);
    }
    catch (Exception ex)
    {
        return Results.Json(new { error = "Failed to fetch celebrity", details = ex.Message }, statusCode: 500);
    }
});

app.MapPost("/celebrities", async (CelebrityRequest request) =>
{
    if (string.IsNullOrWhiteSpace(request.FullName)
        || string.IsNullOrWhiteSpace(request.Nationality)
        || string.IsNullOrWhiteSpace(request.ReqPhotoPath))
    {
        return Results.Json(new { error = "FullName, Nationality, and ReqPhotoPath are required" }, statusCode: 400);
    }

    try
    {
        await using var connection = new SqlConnection(connectionString);
        await connection.OpenAsync();

        const string sql = """
                           INSERT INTO Celebrities (FullName, Nationality, ReqPhotoPath)
                           OUTPUT INSERTED.Id, INSERTED.FullName, INSERTED.Nationality, INSERTED.ReqPhotoPath
                           VALUES (@FullName, @Nationality, @ReqPhotoPath)
                           """;

        await using var command = new SqlCommand(sql, connection);
        command.Parameters.AddWithValue("@FullName", request.FullName);
        command.Parameters.AddWithValue("@Nationality", request.Nationality);
        command.Parameters.AddWithValue("@ReqPhotoPath", request.ReqPhotoPath);

        await using var reader = await command.ExecuteReaderAsync();
        await reader.ReadAsync();

        var inserted = new Celebrity(
            reader.GetInt32(reader.GetOrdinal("Id")),
            reader.GetString(reader.GetOrdinal("FullName")),
            reader.GetString(reader.GetOrdinal("Nationality")),
            reader.GetString(reader.GetOrdinal("ReqPhotoPath"))
        );

        return Results.Created($"/celebrities/{inserted.Id}", inserted);
    }
    catch (Exception ex)
    {
        return Results.Json(new { error = "Failed to insert celebrity", details = ex.Message }, statusCode: 500);
    }
});

app.MapPut("/celebrities/{id:int}", async (int id, CelebrityRequest request) =>
{
    if (string.IsNullOrWhiteSpace(request.FullName)
        || string.IsNullOrWhiteSpace(request.Nationality)
        || string.IsNullOrWhiteSpace(request.ReqPhotoPath))
    {
        return Results.Json(new { error = "FullName, Nationality, and ReqPhotoPath are required" }, statusCode: 400);
    }

    try
    {
        await using var connection = new SqlConnection(connectionString);
        await connection.OpenAsync();

        const string checkSql = "SELECT COUNT(1) FROM Celebrities WHERE Id = @Id";
        await using (var checkCommand = new SqlCommand(checkSql, connection))
        {
            checkCommand.Parameters.AddWithValue("@Id", id);
            var exists = Convert.ToInt32(await checkCommand.ExecuteScalarAsync()) > 0;
            if (!exists)
            {
                return Results.Json(new { error = "Celebrity not found" }, statusCode: 404);
            }
        }

        const string updateSql = """
                                 UPDATE Celebrities
                                 SET FullName = @FullName, Nationality = @Nationality, ReqPhotoPath = @ReqPhotoPath
                                 OUTPUT INSERTED.Id, INSERTED.FullName, INSERTED.Nationality, INSERTED.ReqPhotoPath
                                 WHERE Id = @Id
                                 """;
        await using var updateCommand = new SqlCommand(updateSql, connection);
        updateCommand.Parameters.AddWithValue("@Id", id);
        updateCommand.Parameters.AddWithValue("@FullName", request.FullName);
        updateCommand.Parameters.AddWithValue("@Nationality", request.Nationality);
        updateCommand.Parameters.AddWithValue("@ReqPhotoPath", request.ReqPhotoPath);

        await using var reader = await updateCommand.ExecuteReaderAsync();
        await reader.ReadAsync();

        var updated = new Celebrity(
            reader.GetInt32(reader.GetOrdinal("Id")),
            reader.GetString(reader.GetOrdinal("FullName")),
            reader.GetString(reader.GetOrdinal("Nationality")),
            reader.GetString(reader.GetOrdinal("ReqPhotoPath"))
        );

        return Results.Ok(updated);
    }
    catch (Exception ex)
    {
        return Results.Json(new { error = "Failed to update celebrity", details = ex.Message }, statusCode: 500);
    }
});

app.MapDelete("/celebrities/{id:int}", async (int id) =>
{
    try
    {
        await using var connection = new SqlConnection(connectionString);
        await connection.OpenAsync();

        const string checkSql = "SELECT COUNT(1) FROM Celebrities WHERE Id = @Id";
        await using (var checkCommand = new SqlCommand(checkSql, connection))
        {
            checkCommand.Parameters.AddWithValue("@Id", id);
            var exists = Convert.ToInt32(await checkCommand.ExecuteScalarAsync()) > 0;
            if (!exists)
            {
                return Results.Json(new { error = "Celebrity not found" }, statusCode: 404);
            }
        }

        const string deleteSql = "DELETE FROM Celebrities WHERE Id = @Id";
        await using var deleteCommand = new SqlCommand(deleteSql, connection);
        deleteCommand.Parameters.AddWithValue("@Id", id);
        await deleteCommand.ExecuteNonQueryAsync();

        return Results.Ok(new { message = "Celebrity deleted" });
    }
    catch (Exception ex)
    {
        return Results.Json(new { error = "Failed to delete celebrity", details = ex.Message }, statusCode: 500);
    }
});

app.Run();

public sealed record Celebrity(int Id, string FullName, string Nationality, string ReqPhotoPath);

public sealed record CelebrityRequest(string FullName, string Nationality, string ReqPhotoPath);
//http://localhost:8080/celebrities