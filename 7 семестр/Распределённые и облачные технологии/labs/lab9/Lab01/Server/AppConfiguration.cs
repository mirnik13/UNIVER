namespace Server;

public sealed record AppConfiguration(int Port, string Mode, string Instance)
{
    public static AppConfiguration Load(Func<string, string?>? read = null)
    {
        read ??= Environment.GetEnvironmentVariable;
        var rawPort = read("SERVER_PORT") ?? "5000";
        if (!int.TryParse(rawPort, out var port) || port is < 1 or > 65535)
            throw new ArgumentException("SERVER_PORT должен быть числом от 1 до 65535.");
        var mode = read("APP_MODE");
        if (string.IsNullOrWhiteSpace(mode)) mode = "default";
        return new(port, mode.Trim(), read("POD_NAME") ?? Environment.MachineName);
    }
}
