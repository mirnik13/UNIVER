using Contracts;
using System.Net;
using System.Net.Sockets;
using System.Text.Json;

namespace Server
{
    public class ServerLibrary
    {
        private readonly TcpListener listener;
        private readonly RequestHandler requestHandler;
        private readonly Service service;
        private int clientCounter;

        public int Port { get; private set; }

        public ServerLibrary(int port, Service service)
        {
            listener = new TcpListener(IPAddress.Any, port);
            requestHandler = new RequestHandler(service);
            this.service = service;
        }

        public async Task StartAsync(CancellationToken cancellationToken = default)
        {
            listener.Start();
            Port = ((IPEndPoint)listener.LocalEndpoint).Port;
            Console.WriteLine($"Сервер запущен на порту {Port}");

            try
            {
                while (!cancellationToken.IsCancellationRequested)
                {
                    TcpClient client = await listener.AcceptTcpClientAsync(cancellationToken);
                    int clientId = Interlocked.Increment(ref clientCounter);
                    string clientName = $"Client {clientId}";
                    Console.WriteLine($"{clientName} подключился");

                    // Приём следующего клиента не ждёт завершения обработки текущего.
                    _ = Task.Run(async () =>
                    {
                        string taskId = Task.CurrentId?.ToString() ?? "N/A";
                        await HandleClientAsync(client, clientName, taskId);
                    }, cancellationToken);
                }
            }
            catch (OperationCanceledException)
            {
            }
            catch (ObjectDisposedException)
            {
            }
            finally
            {
                listener.Stop();
            }
        }

        private async Task HandleClientAsync(TcpClient client, string clientName, string taskId)
        {
            try
            {
                using (client)
                using (NetworkStream stream = client.GetStream())
                using (StreamReader reader = new StreamReader(stream))
                using (StreamWriter writer = new StreamWriter(stream) { AutoFlush = true })
                {
                    while (true)
                    {
                        string? json = await reader.ReadLineAsync();

                        if (json == null)
                        {
                            break;
                        }

                        Response response;

                        try
                        {
                            Request? request = JsonSerializer.Deserialize<Request>(json);

                            if (request == null)
                            {
                                response = new Response
                                {
                                    Success = false,
                                    ErrorCode = "INVALID_REQUEST",
                                    ErrorMessage = "Пустой запрос."
                                };
                            }
                            else
                            {
                                service.LogProcessing(clientName, request.Operation, "START", taskId);
                                response = await requestHandler.HandleAsync(request, clientName);
                                service.LogProcessing(clientName, request.Operation, "END", taskId);
                            }
                        }
                        catch (JsonException)
                        {
                            response = new Response
                            {
                                Success = false,
                                ErrorCode = "INVALID_JSON",
                                ErrorMessage = "Некорректный JSON."
                            };
                        }
                        catch (Exception ex)
                        {
                            Console.WriteLine($"{clientName}: ошибка обработки: {ex.Message}");
                            response = new Response
                            {
                                Success = false,
                                ErrorCode = "SERVER_ERROR",
                                ErrorMessage = "Ошибка при обработке запроса."
                            };
                        }

                        try
                        {
                            string responseJson = JsonSerializer.Serialize(response);
                            await writer.WriteLineAsync(responseJson);
                        }
                        catch (IOException)
                        {
                            Console.WriteLine($"{clientName} отключился во время отправки ответа.");
                            break;
                        }
                    }
                }
            }
            catch (IOException ex)
            {
                Console.WriteLine($"{clientName}: ошибка соединения: {ex.Message}");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"{clientName}: необработанная ошибка: {ex.Message}");
            }

            Console.WriteLine($"{clientName} отключился");
        }
    }
}
