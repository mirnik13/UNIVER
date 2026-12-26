using Microsoft.AspNetCore.Http; 
using Ocelot.LoadBalancer.Interfaces;
using Ocelot.Responses;
using Ocelot.Values;
using System.Threading;
using System.Threading.Tasks;

public sealed class WeightedLoadBalancer : ILoadBalancer
{
    private static int _requestCount;

    public WeightedLoadBalancer() { }

    public string Type => nameof(WeightedLoadBalancer);

    public void Release(ServiceHostAndPort hostAndPort)
    {
        
    }

    public async Task<Response<ServiceHostAndPort>> LeaseAsync(HttpContext context)
    {
        var seq = Interlocked.Increment(ref _requestCount) - 1;
        var bucket = seq % 10;

        var desiredPort =
            bucket < 5 ? 5001 :
            bucket < 8 ? 5002 :
            5003;

        var hostAndPort = new ServiceHostAndPort("localhost", desiredPort);
        return await Task.FromResult<Response<ServiceHostAndPort>>(new OkResponse<ServiceHostAndPort>(hostAndPort));
    }
}

