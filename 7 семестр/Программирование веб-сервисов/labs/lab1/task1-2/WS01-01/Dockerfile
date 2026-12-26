# 1. Этап сборки (Build & Publish)
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

COPY WS01-01.csproj ./
RUN dotnet restore "WS01-01.csproj"

COPY . .
RUN dotnet publish "WS01-01.csproj" -c Release -r linux-x64 --self-contained true \
    /p:PublishSingleFile=true /p:PublishTrimmed=false -o /app/publish

# 2. Финальный легковесный образ (runtime-deps)
FROM mcr.microsoft.com/dotnet/runtime-deps:8.0
WORKDIR /app
COPY --from=build /app/publish .
RUN chmod +x ./WS01-01

ENV ASPNETCORE_URLS=http://+:5000
EXPOSE 5000

ENTRYPOINT ["./WS01-01"]
