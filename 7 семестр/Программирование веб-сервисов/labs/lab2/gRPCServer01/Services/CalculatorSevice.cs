using Grpc.Core;
using gRPCServer01;

namespace gRPCServer01.Services;

public class CalculatorService : gRPCServer01.CalculatorService.CalculatorServiceBase
{
    public override Task<MathResponse> SUM(TwoNumbersRequest request, ServerCallContext context)
    {
        return Task.FromResult(new MathResponse { Result = request.X + request.Y });
    }

    public override Task<MathResponse> SUB(TwoNumbersRequest request, ServerCallContext context)
    {
        return Task.FromResult(new MathResponse { Result = request.X - request.Y });
    }

    public override Task<MathResponse> MUL(TwoNumbersRequest request, ServerCallContext context)
    {
        return Task.FromResult(new MathResponse { Result = request.X * request.Y });
    }

    public override Task<MathResponse> DIV(TwoNumbersRequest request, ServerCallContext context)
    {
        if (request.Y == 0)
        {
            // Генерируем исключение gRPC при делении на 0
            throw new RpcException(new Status(StatusCode.InvalidArgument, "Деление на ноль запрещено."));
        }
        return Task.FromResult(new MathResponse { Result = request.X / request.Y });
    }

    public override Task<FactResponse> FACT(FactRequest request, ServerCallContext context)
    {
        if (request.X < 0)
            throw new RpcException(new Status(StatusCode.InvalidArgument, "Факториал отрицательного числа не существует."));
        
        // Максимальное значение int (int32) равно 2 147 483 647.
        // 12! = 479 001 600, а 13! = 6 227 020 800 (превышает int32).
        if (request.X > 12) 
        {
            throw new RpcException(new Status(StatusCode.OutOfRange, "Результат превышает размерность int."));
        }

        int result = 1;
        for (int i = 1; i <= request.X; i++)
        {
            result *= i;
        }

        return Task.FromResult(new FactResponse { Result = result });
    }
}