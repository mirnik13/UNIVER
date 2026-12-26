using System.Text.Json;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.UseDefaultFiles();
app.UseStaticFiles();

const string COOKIE_NAME = "WS02_STATE";

State GetStateFromCookie(HttpContext ctx)
{
    if (ctx.Request.Cookies.TryGetValue(COOKIE_NAME, out var cookieVal) && !string.IsNullOrEmpty(cookieVal))
    {
        try
        {
            return JsonSerializer.Deserialize<State>(cookieVal) ?? new State();
        }
        catch
        {
        }
    }
    return new State();
}

void SaveStateToCookie(HttpContext ctx, State state)
{
    var options = new CookieOptions
    {
        Path = "/",
        HttpOnly = false,
        SameSite = SameSiteMode.Lax,
        Expires = DateTimeOffset.UtcNow.AddHours(2)
    };
    ctx.Response.Cookies.Append(COOKIE_NAME, JsonSerializer.Serialize(state), options);
}

int CalculateResult(State state)
{
    int top = state.Stack.Count > 0 ? state.Stack[^1] : 0;
    return state.BaseResult + top;
}

app.Use(async (context, next) =>
{
    context.Response.Headers.Append("X-Server-Name", Environment.MachineName);
    await next();
});

app.MapGet("/stack", (HttpContext ctx) =>
{
    var state = GetStateFromCookie(ctx);
    SaveStateToCookie(ctx, state);

    return Results.Ok(new
    {
        result = CalculateResult(state),
        baseResult = state.BaseResult,
        stack = state.Stack,
        server = Environment.MachineName
    });
});

app.MapPost("/stack", async (HttpContext ctx) =>
{
    var body = await JsonSerializer.DeserializeAsync<ResultDto>(ctx.Request.Body);
    if (body == null) return Results.BadRequest(new { error = "Некорректный JSON" });

    var state = GetStateFromCookie(ctx);
    state.BaseResult = body.result;
    SaveStateToCookie(ctx, state);

    return Results.Ok(new
    {
        message = "Базовый RESULT обновлен в cookie",
        result = CalculateResult(state),
        server = Environment.MachineName
    });
});

app.MapPut("/stack", (int ADD, HttpContext ctx) =>
{
    var state = GetStateFromCookie(ctx);
    state.Stack.Add(ADD);
    SaveStateToCookie(ctx, state);

    return Results.Ok(new
    {
        message = $"Добавлено в стек (cookie): {ADD}",
        result = CalculateResult(state),
        stack = state.Stack,
        server = Environment.MachineName
    });
});

app.MapDelete("/stack", (HttpContext ctx) =>
{
    var state = GetStateFromCookie(ctx);
    if (state.Stack.Count > 0)
    {
        int popped = state.Stack[^1];
        state.Stack.RemoveAt(state.Stack.Count - 1);
        SaveStateToCookie(ctx, state);

        return Results.Ok(new
        {
            message = $"Извлечено из стека (cookie): {popped}",
            result = CalculateResult(state),
            stack = state.Stack,
            server = Environment.MachineName
        });
    }

    return Results.Ok(new
    {
        message = "Стек уже пуст",
        result = CalculateResult(state),
        stack = state.Stack,
        server = Environment.MachineName
    });
});

app.Run();

public class State
{
    public int BaseResult { get; set; } = 0;
    public List<int> Stack { get; set; } = new();
}

public record ResultDto(int result);
