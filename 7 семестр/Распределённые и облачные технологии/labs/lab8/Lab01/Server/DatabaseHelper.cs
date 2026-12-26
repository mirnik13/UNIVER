using Microsoft.Data.SqlClient;

namespace Server
{
    public static class DatabaseHelper
    {
        private static string BaseConnectionString => Environment.GetEnvironmentVariable("RENTAL_DB_CONNECTION")
            ?? "Server=(localdb)\\mssqllocaldb;Integrated Security=True;TrustServerCertificate=True;Connect Timeout=3";

        private static string ForDatabase(string name) => new SqlConnectionStringBuilder(BaseConnectionString)
        {
            InitialCatalog = name
        }.ConnectionString;

        private static string MasterConnectionString => ForDatabase("master");
        public static string PrimaryConnectionString => ForDatabase("RentalDb_Primary");
        public static string ReplicaConnectionString => ForDatabase("RentalDb_Replica");

        public static void InitializeDatabases()
        {
            Console.WriteLine("[DB] Начинаем инициализацию кластера баз данных...");

            InitializeSingleDatabase("RentalDb_Primary", PrimaryConnectionString);
            InitializeSingleDatabase("RentalDb_Replica", ReplicaConnectionString);

            Console.WriteLine("[DB] Инициализация завершена. Primary и Replica полностью идентичны.");
        }

        private static void InitializeSingleDatabase(string dbName, string connectionString)
        {
            using (var masterConn = new SqlConnection(MasterConnectionString))
            {
                masterConn.Open();
                var cmd = masterConn.CreateCommand();
                cmd.CommandText = $@"
                    IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = '{dbName}')
                    BEGIN
                        CREATE DATABASE {dbName};
                    END;";
                cmd.ExecuteNonQuery();
            }

            using (var connection = new SqlConnection(connectionString))
            {
                connection.Open();
                var cmd = connection.CreateCommand();

                cmd.CommandText = @"
                    IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Cars' and xtype='U')
                    CREATE TABLE Cars (
                        Id INT PRIMARY KEY IDENTITY(1,1),
                        Model NVARCHAR(100) NOT NULL,
                        LicensePlate NVARCHAR(50) NOT NULL,
                        IsAvailable INT NOT NULL DEFAULT 1
                    );

                    IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Customers' and xtype='U')
                    CREATE TABLE Customers (
                        Id INT PRIMARY KEY IDENTITY(1,1),
                        Name NVARCHAR(100) NOT NULL,
                        DriverLicense NVARCHAR(50) NOT NULL
                    );

                    IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Rentals' and xtype='U')
                    CREATE TABLE Rentals (
                        Id INT PRIMARY KEY IDENTITY(1,1),
                        CarId INT NOT NULL,
                        CustomerId INT NOT NULL,
                        FromDate NVARCHAR(50) NOT NULL,
                        ToDate NVARCHAR(50) NOT NULL,
                        IsActive INT NOT NULL DEFAULT 1,
                        FOREIGN KEY(CarId) REFERENCES Cars(Id),
                        FOREIGN KEY(CustomerId) REFERENCES Customers(Id)
                    );
                ";
                cmd.ExecuteNonQuery();

                cmd.CommandText = "SELECT COUNT(*) FROM Cars";
                int count = (int)cmd.ExecuteScalar();
                if (count == 0)
                {
                    InsertTestData(connection, dbName);
                }
            }
        }

        private static void InsertTestData(SqlConnection connection, string dbName)
        {
            var cmd = connection.CreateCommand();
            cmd.CommandText = @"
                INSERT INTO Cars (Model, LicensePlate, IsAvailable) VALUES 
                ('Toyota Corolla', 'A111AA', 1),
                ('Honda Civic', 'B222BB', 1),
                ('Ford Focus', 'C333CC', 1);

                INSERT INTO Customers (Name, DriverLicense) VALUES 
                ('Ivan Petrov', 'DL123456'),
                ('Anna Ivanova', 'DL987654');
            ";
            cmd.ExecuteNonQuery();
            Console.WriteLine($"[DB MSSQL] База данных {dbName} инициализирована тестовыми данными.");
        }
    }
}