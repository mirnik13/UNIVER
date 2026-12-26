using System.Net;
using System.Net.Sockets;
using System.Text.Json;
using Contracts;

namespace Server
{
    internal class ServerLibrary
    {
        private readonly TcpListener listener;
        private readonly RequestHandler requestHandler;

        public ServerLibrary(int port, Service service)
        {
            listener = new TcpListener(IPAddress.Any, port);//прослушивание запросов
            requestHandler = new RequestHandler(service);
        }

        public async Task StartAsync()
        {
            listener.Start();
            Console.WriteLine("Сервер запущен на порту 5000");

            while (true)//бесконечно ждёт
            {
                TcpClient client = await listener.AcceptTcpClientAsync();
                Console.WriteLine("Клиент подключился");

                _ = HandleClientAsync(client);
            }
        }

        private async Task HandleClientAsync(TcpClient client)
        {
            using (client)
            using (NetworkStream stream = client.GetStream())
            using (StreamReader reader = new StreamReader(stream))
            using (StreamWriter writer = new StreamWriter(stream)
            {
                AutoFlush = true
            })
            {
                try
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
                            Request? request =
                                JsonSerializer.Deserialize<Request>(json);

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
                                response = requestHandler.Handle(request);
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

                        string responseJson = JsonSerializer.Serialize(response);
                        await writer.WriteLineAsync(responseJson);
                    }
                }
                catch (IOException ex)
                {
                    Console.WriteLine($"Ошибка соединения: {ex.Message}");
                }
            }

            Console.WriteLine("Клиент отключился");
        }
    }
}
