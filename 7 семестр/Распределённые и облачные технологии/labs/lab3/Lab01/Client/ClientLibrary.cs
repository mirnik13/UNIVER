using System.Net.Sockets;
using System.Text.Json;
using Contracts;

namespace Client
{
    public class ClientLibrary : IDisposable
    {
        private TcpClient? tcpClient;
        private StreamReader? reader;
        private StreamWriter? writer;

        public async Task ConnectAsync(string host, int port)
        {
            if (tcpClient?.Connected == true)
            {
                throw new InvalidOperationException("Клиент уже подключён.");
            }

            tcpClient = new TcpClient();

            try
            {
                await tcpClient.ConnectAsync(host, port);

                NetworkStream stream = tcpClient.GetStream();
                reader = new StreamReader(stream);
                writer = new StreamWriter(stream)
                {
                    AutoFlush = true
                };
            }
            catch
            {
                tcpClient.Dispose();
                tcpClient = null;
                throw;
            }
        }

        public async Task<Response> SendAsync(string operation, object data)
        {
            if (writer == null || reader == null || tcpClient?.Connected != true)
            {
                throw new InvalidOperationException(
                    "Клиент не подключён к серверу.");
            }

            Request request = new Request
            {
                Operation = operation,
                Data = JsonSerializer.SerializeToElement(data)
            };

            string requestJson = JsonSerializer.Serialize(request);

            await writer.WriteLineAsync(requestJson);//отправка

            string? responseJson = await reader.ReadLineAsync();

            if (responseJson == null)
            {
                throw new IOException("Сервер закрыл соединение.");
            }

            Response? response =
                JsonSerializer.Deserialize<Response>(responseJson);

            if (response == null)
            {
                throw new IOException("Не удалось прочитать ответ сервера.");
            }

            return response;
        }

        public void Dispose()
        {
            writer?.Dispose();
            reader?.Dispose();
            tcpClient?.Dispose();
        }
    }
}
