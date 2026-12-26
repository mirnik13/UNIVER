using Contracts;
using Contracts.dataClasses;
using System.Text.Json;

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
            catch (Exception ex)
            {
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

            if (request == null || string.IsNullOrWhiteSpace(request.model))
                return InvalidData();

            Car? car = service.SearchCar(request.model);

            if (car == null)
            {
                return new Response
                {
                    Success = false,
                    ErrorCode = "CAR_NOT_FOUND",
                    ErrorMessage = "Автомобиль не найден."
                };
            }

            return new Response { Success = true, Data = JsonSerializer.SerializeToElement(car) };
        }

        private async Task<Response> HandleCreateRentalAsync(JsonElement data, string clientIdentifier)
        {
            CreateRental? request = JsonSerializer.Deserialize<CreateRental>(data.GetRawText());

            if (request == null ||
                string.IsNullOrWhiteSpace(request.carModel) ||
                string.IsNullOrWhiteSpace(request.customerName) ||
                request.fromDate == null ||
                request.toDate == null)
            {
                return InvalidData();
            }

            if (request.fromDate > request.toDate)
            {
                return new Response
                {
                    Success = false,
                    ErrorCode = "INVALID_DATA",
                    ErrorMessage = "Дата начала не может быть позже даты окончания аренды."
                };
            }

            Car? car = service.SearchCar(request.carModel);

            if (car == null)
            {
                return new Response
                {
                    Success = false,
                    ErrorCode = "CAR_NOT_FOUND",
                    ErrorMessage = "Автомобиль не найден."
                };
            }

            if (!service.CustomerExists(request.customerName))
            {
                return new Response
                {
                    Success = false,
                    ErrorCode = "CUSTOMER_NOT_FOUND",
                    ErrorMessage = "Клиент не найден."
                };
            }

            int rentalId = await service.CreateRentalAsync(
                clientIdentifier,
                request.customerName,
                request.carModel,
                request.fromDate.Value,
                request.toDate.Value);

            if (rentalId < 0)
            {
                return new Response
                {
                    Success = false,
                    ErrorCode = "CAR_UNAVAILABLE",
                    ErrorMessage = "Автомобиль недоступен в выбранный период."
                };
            }

            return new Response
            {
                Success = true,
                Data = JsonSerializer.SerializeToElement(new { RentalId = rentalId })
            };
        }

        private Response HandleCancelRental(JsonElement data)
        {
            CancelRental? request = JsonSerializer.Deserialize<CancelRental>(data.GetRawText());

            if (request == null)
                return InvalidData();

            bool cancelled = service.CancelRental(request.rentalId);

            if (!cancelled)
            {
                return new Response
                {
                    Success = false,
                    ErrorCode = "RENTAL_NOT_FOUND",
                    ErrorMessage = "Аренда не найдена или уже неактивна."
                };
            }

            return new Response
            {
                Success = true,
                Data = JsonSerializer.SerializeToElement(new { Message = "Аренда отменена." })
            };
        }

        private Response HandleReturnCar(JsonElement data)
        {
            ReturnCar? request = JsonSerializer.Deserialize<ReturnCar>(data.GetRawText());

            if (request == null)
                return InvalidData();

            bool returned = service.ReturnCar(request.rentalId);

            if (!returned)
            {
                return new Response
                {
                    Success = false,
                    ErrorCode = "RENTAL_NOT_FOUND",
                    ErrorMessage = "Аренда не найдена или автомобиль уже возвращён."
                };
            }

            return new Response
            {
                Success = true,
                Data = JsonSerializer.SerializeToElement(new { Message = "Автомобиль возвращён." })
            };
        }

        private Response HandleGetServerTime()
        {
            DateTime serverTime = service.GetServerTime();
            return new Response
            {
                Success = true,
                Data = JsonSerializer.SerializeToElement(new { ServerTime = serverTime })
            };
        }

        private Response InvalidData()
        {
            return new Response
            {
                Success = false,
                ErrorCode = "INVALID_DATA",
                ErrorMessage = "Не заполнены обязательные поля."
            };
        }
    }
}