using System.Text.Json;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDistributedMemoryCache();
builder.Services.AddSession(options =>
{
    options.Cookie.Name = ".WS01.Session";
    options.IdleTimeout = TimeSpan.FromMinutes(30);
    options.Cookie.HttpOnly = false;
    options.Cookie.IsEssential = true;
});

var app = builder.Build();

app.UseSession();
app.UseDefaultFiles();
app.UseStaticFiles();


int globalBaseResult = 0;


void TouchSession(ISession session)
{
    if (string.IsNullOrEmpty(session.GetString("INIT")))
    {
        session.SetString("INIT", "1");
    }
}


Stack<int> GetStack(ISession session)
{
    var json = session.GetString("STACK");
    if (string.IsNullOrEmpty(json)) return new Stack<int>();
    var list = JsonSerializer.Deserialize<List<int>>(json) ?? new List<int>();
    return new Stack<int>(list.AsEnumerable().Reverse());
}

void SaveStack(ISession session, Stack<int> stack)
{
    var list = stack.ToList();
    list.Reverse();
    session.SetString("STACK", JsonSerializer.Serialize(list));
}


int CalculateResult(ISession session)
{
    var stack = GetStack(session);
    int top = stack.Count > 0 ? stack.Peek() : 0;
    return globalBaseResult + top;
}

app.Use(async (context, next) =>
{
    context.Response.Headers.Append("X-Server-Name", Environment.MachineName);
    await next();
});

// GET /stack
app.MapGet("/stack", (HttpContext ctx) =>
{
    TouchSession(ctx.Session);
    int result = CalculateResult(ctx.Session);
    var stack = GetStack(ctx.Session);

    return Results.Ok(new
    {
        result,
        rawResult = globalBaseResult, 
        stack = stack.ToArray(),
        node = Environment.MachineName
    });
});


app.MapPost("/stack", async (HttpContext ctx) =>
{
    TouchSession(ctx.Session);
    var body = await JsonSerializer.DeserializeAsync<ResultDto>(ctx.Request.Body);
    if (body == null) return Results.BadRequest("Invalid JSON");


    globalBaseResult = body.result;

    return Results.Ok(new
    {
        message = "Global RESULT updated",
        result = CalculateResult(ctx.Session),
        rawResult = globalBaseResult,
        node = Environment.MachineName
    });
});


app.MapPut("/stack", (int ADD, HttpContext ctx) =>
{
    TouchSession(ctx.Session);
    var stack = GetStack(ctx.Session);
    stack.Push(ADD);
    SaveStack(ctx.Session, stack);

    return Results.Ok(new
    {
        message = $"Pushed {ADD}",
        result = CalculateResult(ctx.Session),
        rawResult = globalBaseResult,
        stack = stack.ToArray(),
        node = Environment.MachineName
    });
});

app.MapDelete("/stack", (HttpContext ctx) =>
{
    TouchSession(ctx.Session);
    var stack = GetStack(ctx.Session);

    if (stack.Count > 0)
    {
        int popped = stack.Pop();
        SaveStack(ctx.Session, stack);

        return Results.Ok(new
        {
            message = $"Popped {popped}",
            result = CalculateResult(ctx.Session),
            rawResult = globalBaseResult,
            stack = stack.ToArray(),
            node = Environment.MachineName
        });
    }

    return Results.Ok(new
    {
        message = "empty",
        result = CalculateResult(ctx.Session),
        rawResult = globalBaseResult,
        stack = stack.ToArray(),
        node = Environment.MachineName
    });
});

app.Run();

record ResultDto(int result);