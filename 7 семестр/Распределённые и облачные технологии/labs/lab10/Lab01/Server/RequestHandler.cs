using System.Text.Json;
using Contracts;
using Contracts.dataClasses;

namespace Server
{
    public class RequestHandler
    {
        private readonly Service service;

        public RequestHandler(Service service)
        {
            this.service = service;
        }

        public Response Handle(Request request, string clientIdentifier = "Client")
        {
            return HandleAsync(request, clientIdentifier).GetAwaiter().GetResult();
        }

        public async Task<Response> HandleAsync(Request request, string clientIdentifier = "Client")
        {
            try
            {
                switch (request.Operation)
                {
                    case Operations.SearchCar:
                        return HandleSearchCar(request.Data);

                    case Operations.CreateRental:
                        return await HandleCreateRentalAsync(request.Data, clientIdentifier);

                    case Operations.CancelRental:
                        return HandleCancelRental(request.Data);

                    case Operations.ReturnCar:
                        return HandleReturnCar(request.Data);

                    case Operations.GetServerTime:
                        return HandleGetServerTime();

                    case Operations.GetServerInfo:
                        return new Response { Success = true, Data = JsonSerializer.SerializeToElement(new {
                            Version = BuildInfo.Version,
                            Instance = Environment.GetEnvironmentVariable("POD_NAME") ?? Environment.MachineName,
                            Mode = AppConfiguration.Load().Mode
                        }) };

                    case Operations.KillPrimary:
                        return HandleKillPrimary();

                    case Operations.RestorePrimary:
                        return HandleRestorePrimary();

                    case Operations.BreakNotification: // ЛР 6
                        service.NotificationSub.IsBroken = true;
                        return new Response { Success = true, Data = JsonSerializer.SerializeToElement(new { Message = "Notification Service сломан!" }) };

                    // --- НОВЫЕ КОМАНДЫ ДЛЯ ЛР 7 (КОНСЕНСУС) ---
                    case Operations.ChangeRentalStatus:
                        return await HandleChangeRentalStatusAsync(request.Data);

                    case Operations.FailNode:
                        return HandleNodeControl(request.Data, fail: true);

                    case Operations.RestoreNode:
                        return HandleNodeControl(request.Data, fail: false);
                    // ------------------------------------------

                    default:
                        return new Response
                        {
                            Success = false,
                            ErrorCode = "UNKNOWN_OPERATION",
                            ErrorMessage = $"Неизвестная операция: {request.Operation}"
                        };
                }
            }
            catch (JsonException)
            {
                return new Response
                {
                    Success = false,
                    ErrorCode = "INVALID_DATA",
                    ErrorMessage = "Некорректные данные запроса."
                };
            }
            catch (Microsoft.Data.SqlClient.SqlException ex)
            {
                Console.WriteLine($"[DB] {ex.Message}");
                return new Response { Success = false, ErrorCode = "DATABASE_UNAVAILABLE", ErrorMessage = "База данных недоступна. Повторите запрос позже." };
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[ERROR] {ex.Message}");
                return new Response
                {
                    Success = false,
                    ErrorCode = "SERVER_ERROR",
                    ErrorMessage = ex.Message
                };
            }
        }

        private Response HandleSearchCar(JsonElement data)
        {
            SearchCar? request = JsonSerializer.Deserialize<SearchCar>(data.GetRawText());
            if (request == null || string.IsNullOrWhiteSpace(request.model)) return InvalidData();

            Car? car = service.SearchCar(request.model);
            if (car == null)
            {
                return new Response { Success = false, ErrorCode = "CAR_NOT_FOUND", ErrorMessage = "Автомобиль не найден." };
            }
            return new Response { Success = true, Data = JsonSerializer.SerializeToElement(car) };
        }

        private async Task<Response> HandleCreateRentalAsync(JsonElement data, string clientIdentifier)
        {
            CreateRental? request = JsonSerializer.Deserialize<CreateRental>(data.GetRawText());
            if (request == null || string.IsNullOrWhiteSpace(request.carModel) || string.IsNullOrWhiteSpace(request.customerName) || request.fromDate == null || request.toDate == null)
                return InvalidData();

            if (request.fromDate > request.toDate)
                return new Response { Success = false, ErrorCode = "INVALID_DATA", ErrorMessage = "Дата начала не может быть позже даты окончания аренды." };

            Car? car = service.SearchCar(request.carModel);
            if (car == null)
                return new Response { Success = false, ErrorCode = "CAR_NOT_FOUND", ErrorMessage = "Автомобиль не найден." };

            if (!service.CustomerExists(request.customerName))
                return new Response { Success = false, ErrorCode = "CUSTOMER_NOT_FOUND", ErrorMessage = "Клиент не найден." };

            int rentalId = await service.CreateRentalAsync(
                clientIdentifier,
                request.customerName,
                request.carModel,
                request.fromDate.Value,
                request.toDate.Value,
                request.SimulateError);

            if (rentalId < 0)
                return new Response { Success = false, ErrorCode = "CAR_UNAVAILABLE", ErrorMessage = "Автомобиль недоступен или произошла ошибка базы данных." };

            return new Response { Success = true, Data = JsonSerializer.SerializeToElement(new { RentalId = rentalId }) };
        }

        private Response HandleCancelRental(JsonElement data) => FinishRental(data, false);
        private Response HandleReturnCar(JsonElement data) => FinishRental(data, true);

        private Response FinishRental(JsonElement data, bool returnCar)
        {
            int id = returnCar ? JsonSerializer.Deserialize<ReturnCar>(data.GetRawText())?.rentalId ?? 0
                               : JsonSerializer.Deserialize<CancelRental>(data.GetRawText())?.rentalId ?? 0;
            if (id <= 0) return InvalidData();
            bool success = returnCar ? service.ReturnCar(id) : service.CancelRental(id);
            return success ? new Response { Success = true, Data = JsonSerializer.SerializeToElement(new { RentalId = id }) }
                : new Response { Success = false, ErrorCode = "RENTAL_NOT_FOUND", ErrorMessage = "Активная аренда не найдена." };
        }

        private Response HandleGetServerTime()
        {
            DateTime serverTime = service.GetServerTime();
            return new Response { Success = true, Data = JsonSerializer.SerializeToElement(new { ServerTime = serverTime }) };
        }

        private Response HandleKillPrimary()
        {
            service.KillPrimary();
            return new Response { Success = true, Data = JsonSerializer.SerializeToElement(new { Message = "Primary БД отключена. Трафик переведен на Replica." }) };
        }

        private Response HandleRestorePrimary()
        {
            service.RestorePrimary();
            return new Response { Success = true, Data = JsonSerializer.SerializeToElement(new { Message = "Primary БД восстановлена. Трафик возвращен на Primary." }) };
        }

        // --- ОБРАБОТЧИКИ ДЛЯ ЛР 7 (КОНСЕНСУС) ---
        private async Task<Response> HandleChangeRentalStatusAsync(JsonElement data)
        {
            var req = JsonSerializer.Deserialize<ChangeRentalStatusReq>(data.GetRawText());
            if (req == null) return InvalidData();

            bool success = await service.ChangeRentalStatusAsync(req.RentalId, req.NewStatus);
            if (success)
            {
                return new Response { Success = true, Data = JsonSerializer.SerializeToElement(new { Message = "Консенсус достигнут. Статус изменен." }) };
            }
            return new Response { Success = false, ErrorCode = "NO_CONSENSUS", ErrorMessage = "Нет консенсуса (отсутствует большинство). Операция отклонена." };
        }

        private Response HandleNodeControl(JsonElement data, bool fail)
        {
            var req = JsonSerializer.Deserialize<NodeControlReq>(data.GetRawText());
            if (req == null) return InvalidData();

            if (fail) service.FailNode(req.NodeId);
            else service.RestoreNode(req.NodeId);

            return new Response { Success = true };
        }
        // ----------------------------------------

        private Response InvalidData() => new Response { Success = false, ErrorCode = "INVALID_DATA", ErrorMessage = "Не заполнены обязательные поля." };
    }
}
