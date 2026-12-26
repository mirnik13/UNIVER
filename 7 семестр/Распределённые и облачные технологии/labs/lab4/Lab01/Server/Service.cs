using System.Collections.Concurrent;
using Contracts;
using Server.Events;
using Microsoft.Data.SqlClient;

namespace Server
{
    public class Service
    {
        public int ProcessingDelayMs { get; set; } = 10_000;

        private readonly object _syncLock = new object();

        public ConcurrentQueue<ProcessingLogEntry> ProcessingLog { get; } = new();
        public event Action<LibraryEvent>? EventOccurred;

        private void CreateEvent(string name, string message)
        {
            EventOccurred?.Invoke(new LibraryEvent(name, message));
        }

        public void LogProcessing(string clientId, string operation, string phase, string? taskId = null)
        {
            ProcessingLogEntry entry = new ProcessingLogEntry
            {
                Time = DateTime.Now,
                ClientId = clientId,
                Operation = operation,
                Phase = phase,
                TaskId = taskId ?? Task.CurrentId?.ToString() ?? "N/A",
                ThreadId = Environment.CurrentManagedThreadId
            };
            ProcessingLog.Enqueue(entry);
            Console.WriteLine(entry.ToString());
        }

        public DateTime GetServerTime()
        {
            Thread.Sleep(500);
            return DateTime.UtcNow;
        }

        public Car? SearchCar(string model)
        {
            using (var connection = new SqlConnection(DatabaseHelper.ConnectionString))
            {
                connection.Open();
                var cmd = connection.CreateCommand();
                cmd.CommandText = "SELECT Id, Model, LicensePlate, IsAvailable FROM Cars WHERE Model = @model";
                cmd.Parameters.AddWithValue("@model", model);

                using (var reader = cmd.ExecuteReader())
                {
                    if (reader.Read())
                    {
                        return new Car
                        {
                            Id = reader.GetInt32(0),
                            Model = reader.GetString(1),
                            LicensePlate = reader.GetString(2),
                            IsAvailable = reader.GetInt32(3) == 1
                        };
                    }
                }
            }
            return null;
        }

        public bool CustomerExists(string name)
        {
            using (var connection = new SqlConnection(DatabaseHelper.ConnectionString))
            {
                connection.Open();
                var cmd = connection.CreateCommand();
                cmd.CommandText = "SELECT COUNT(*) FROM Customers WHERE Name = @name";
                cmd.Parameters.AddWithValue("@name", name);
                return (int)cmd.ExecuteScalar() > 0;
            }
        }

        public async Task<int> CreateRentalAsync(
            string clientIdentifier, string customerName, string carModel, DateTime fromDate, DateTime toDate, bool simulateError)
        {
            return await Task.Run(() =>
            {
                LogProcessing(clientIdentifier, "CreateRental", "LOCK WAIT");

                lock (_syncLock)
                {
                    LogProcessing(clientIdentifier, "CreateRental", "LOCK ENTERED");

                    using (var connection = new SqlConnection(DatabaseHelper.ConnectionString))
                    {
                        connection.Open();

                        //проверка ресурса в БД
                        int carId = -1;
                        bool isAvailable = false;
                        using (var cmd = connection.CreateCommand())
                        {
                            cmd.CommandText = "SELECT Id, IsAvailable FROM Cars WHERE Model = @model";
                            cmd.Parameters.AddWithValue("@model", carModel);
                            using (var reader = cmd.ExecuteReader())
                            {
                                if (reader.Read())
                                {
                                    carId = reader.GetInt32(0);
                                    isAvailable = reader.GetInt32(1) == 1;
                                }
                            }
                        }

                        if (carId == -1) return -1;

                        LogProcessing(clientIdentifier, "CreateRental", $"Available = {(isAvailable ? 1 : 0)}");

                        if (!isAvailable)
                        {
                            LogProcessing(clientIdentifier, "CreateRental", "FAIL (Resource occupied)");
                            LogProcessing(clientIdentifier, "CreateRental", "UNLOCK");
                            return -1;
                        }

                        if (ProcessingDelayMs > 0)
                        {
                            Thread.Sleep(ProcessingDelayMs);
                        }

                        int customerId = -1;
                        using (var cmd = connection.CreateCommand())
                        {
                            cmd.CommandText = "SELECT Id FROM Customers WHERE Name = @name";
                            cmd.Parameters.AddWithValue("@name", customerName);
                            var result = cmd.ExecuteScalar();
                            if (result != null) customerId = Convert.ToInt32(result);
                        }
                        if (customerId == -1) return -1;

                        // ТРАНЗАКЦИЯ MSSQL
                        using (var transaction = connection.BeginTransaction())
                        {
                            try
                            {
                                int newRentalId;

                                using (var insertCmd = connection.CreateCommand())
                                {
                                    insertCmd.Transaction = transaction;
                                    insertCmd.CommandText = @"
                                        INSERT INTO Rentals (CarId, CustomerId, FromDate, ToDate, IsActive) 
                                        VALUES (@carId, @customerId, @fromDate, @toDate, 1);
                                        SELECT CAST(SCOPE_IDENTITY() AS INT);";
                                    insertCmd.Parameters.AddWithValue("@carId", carId);
                                    insertCmd.Parameters.AddWithValue("@customerId", customerId);
                                    insertCmd.Parameters.AddWithValue("@fromDate", fromDate.ToString("yyyy-MM-dd"));
                                    insertCmd.Parameters.AddWithValue("@toDate", toDate.ToString("yyyy-MM-dd"));

                                    newRentalId = Convert.ToInt32(insertCmd.ExecuteScalar());
                                }

                                if (simulateError)
                                {
                                    LogProcessing(clientIdentifier, "CreateRental", "СИМУЛЯЦИЯ ОШИБКИ БИЗНЕС-ЛОГИКИ...");
                                    throw new Exception("Искусственный сбой!");
                                }

                                using (var updateCmd = connection.CreateCommand())
                                {
                                    updateCmd.Transaction = transaction;
                                    updateCmd.CommandText = "UPDATE Cars SET IsAvailable = 0 WHERE Id = @carId";
                                    updateCmd.Parameters.AddWithValue("@carId", carId);
                                    updateCmd.ExecuteNonQuery();
                                }

                                transaction.Commit();
                                LogProcessing(clientIdentifier, "CreateRental", "TRANSACTION COMMIT SUCCESS");
                                LogProcessing(clientIdentifier, "CreateRental", "UNLOCK");
                                return newRentalId;
                            }
                            catch (Exception ex)
                            {
                                transaction.Rollback();
                                LogProcessing(clientIdentifier, "CreateRental", $"TRANSACTION ROLLBACK: {ex.Message}");
                                LogProcessing(clientIdentifier, "CreateRental", "UNLOCK");
                                return -1;
                            }
                        }
                    }
                }
            });
        }

        public bool CancelRental(int rentalId) => false;
        public bool ReturnCar(int rentalId) => false;
    }
}