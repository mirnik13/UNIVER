FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY Contracts/Contracts.csproj Contracts/
COPY Server/Server.csproj Server/
RUN dotnet restore Server/Server.csproj
COPY Contracts/ Contracts/
COPY Server/ Server/
RUN dotnet publish Server/Server.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/runtime:8.0 AS runtime
WORKDIR /app
COPY --from=build /app/publish/ .
EXPOSE 5000
ENTRYPOINT ["dotnet", "Server.dll"]
