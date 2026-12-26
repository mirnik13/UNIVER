using Microsoft.Data.SqlClient;

namespace Server
{
    public static class DatabaseHelper
    {
        private const string MasterConnectionString = "Server=(localdb)\\mssqllocaldb;Database=master;Trusted_Connection=True;TrustServerCertificate=True;";

        public const string ConnectionString = "Server=(localdb)\\mssqllocaldb;Database=RentalDb;Trusted_Connection=True;TrustServerCertificate=True;";

        public static void InitializeDatabase()
        {
            //создаем саму бд
            using (var masterConn = new SqlConnection(MasterConnectionString))
            {
                masterConn.Open();
                var cmd = masterConn.CreateCommand();
                cmd.CommandText = @"
                    IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'RentalDb')
                    BEGIN
                        CREATE DATABASE RentalDb;
                    END;";
                cmd.ExecuteNonQuery();
            }

            //создаем таблицы
            using (var connection = new SqlConnection(ConnectionString))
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
                    );";
                cmd.ExecuteNonQuery();

                //таблица клиентов
                cmd.CommandText = @"
                    IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Customers' and xtype='U')
                    CREATE TABLE Customers (
                        Id INT PRIMARY KEY IDENTITY(1,1),
                        Name NVARCHAR(100) NOT NULL,
                        DriverLicense NVARCHAR(50) NOT NULL
                    );";
                cmd.ExecuteNonQuery();

                //таблица аренды
                cmd.CommandText = @"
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
                    );";
                cmd.ExecuteNonQuery();
                cmd.CommandText = "SELECT COUNT(*) FROM Cars";
                int count = (int)cmd.ExecuteScalar();
                if (count == 0)
                {
                    InsertTestData(connection);
                }
            }
        }

        private static void InsertTestData(SqlConnection connection)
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
            Console.WriteLine("[DB MSSQL] База данных RentalDb инициализирована. Тестовые данные добавлены.");
        }
    }
}