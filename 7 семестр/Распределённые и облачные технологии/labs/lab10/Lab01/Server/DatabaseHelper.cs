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
        private static string DatabaseName(string suffix)
        {
            var prefix = Environment.GetEnvironmentVariable("RENTAL_DB_PREFIX") ?? "RentalDb";
            if (!System.Text.RegularExpressions.Regex.IsMatch(prefix, @"\A[A-Za-z][A-Za-z0-9_]{0,60}\z"))
                throw new ArgumentException("RENTAL_DB_PREFIX должен быть SQL идентификатором до 61 символа.");
            return prefix + suffix;
        }
        public static string PrimaryConnectionString => ForDatabase(DatabaseName("_Primary"));
        public static string ReplicaConnectionString => ForDatabase(DatabaseName("_Replica"));

        public static void InitializeDatabases()
        {
            // Session lock in master serializes schema creation and seeding across Pods.
            using var initialization = new SqlConnection(MasterConnectionString);
            initialization.Open();
            using var acquire = initialization.CreateCommand();
            acquire.CommandText = @"DECLARE @result int;
                EXEC @result = sys.sp_getapplock @Resource=N'Lab9Initialize',
                    @LockMode='Exclusive', @LockOwner='Session', @LockTimeout=60000;
                SELECT @result;";
            acquire.CommandTimeout = 65;
            if (Convert.ToInt32(acquire.ExecuteScalar()) < 0)
                throw new InvalidOperationException("Не удалось получить блокировку инициализации БД.");
            try
            {
            Console.WriteLine("[DB] Начинаем инициализацию кластера баз данных...");

            InitializeSingleDatabase(DatabaseName("_Primary"), PrimaryConnectionString);
            InitializeSingleDatabase(DatabaseName("_Replica"), ReplicaConnectionString);

            Console.WriteLine("[DB] Схемы Primary и Replica готовы. Существующие данные сохранены.");
            }
            finally
            {
                using var release = initialization.CreateCommand();
                release.CommandText = "EXEC sys.sp_releaseapplock @Resource=N'Lab9Initialize', @LockOwner='Session';";
                release.ExecuteNonQuery();
            }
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
