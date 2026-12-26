using System.Collections.Concurrent;
using Contracts;
using Server.Events;
using Microsoft.Data.SqlClient;
using Server.PubSub; //подключаем Pub/Sub
using Server.PubSub.Subscribers; //подключаем Подписчиков
using Server.Consensus; // Подключаем наш кластер
namespace Server
{
    public class Service
    {
        public int ProcessingDelayMs { get; set; } = 3000;

        private readonly object _syncLock = new object();

        public ConcurrentQueue<ProcessingLogEntry> ProcessingLog { get; } = new();
        public event Action<LibraryEvent>? EventOccurred;

        public Publisher AppPublisher { get; }
        public NotificationSubscriber NotificationSub { get; }

        public ConsensusCluster Cluster { get; } = new ConsensusCluster();
        public bool IsPrimaryAlive { get; private set; } = true;

        public string ActiveConnectionString =>
            IsPrimaryAlive ? DatabaseHelper.PrimaryConnectionString : DatabaseHelper.ReplicaConnectionString;

        public Service()
        {
            //брокер
            var broker = new MessageBroker("MainBroker");

            //подписчики
            var logger = new LoggerSubscriber();
            NotificationSub = new NotificationSubscriber();
            var analytics = new AnalyticsSubscriber();

            //регистрируем
            broker.Subscribe("RentalCreated", logger);
            broker.Subscribe("RentalCancelled", logger);
            broker.Subscribe("CarReturned", logger);

            broker.Subscribe("RentalCreated", NotificationSub);
            broker.Subscribe("RentalCancelled", NotificationSub);

            broker.Subscribe("RentalCreated", analytics);

            AppPublisher = new Publisher(broker);
        }

        public void KillPrimary()
        {
            IsPrimaryAlive = false;
            CreateEvent("Cluster", "PRIMARY УПАЛ! Трафик переключен на REPLICA.");
        }

        public void RestorePrimary()
        {
            IsPrimaryAlive = true;
            CreateEvent("Cluster", "PRIMARY ВОССТАНОВЛЕН! Трафик возвращен на Primary.");
        }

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
            Console.WriteLine($"[Instance: {Environment.GetEnvironmentVariable("POD_NAME") ?? Environment.MachineName}] {entry}");
        }

        public DateTime GetServerTime()
        {
            Thread.Sleep(500);
            return DateTime.UtcNow;
        }

        public Car? SearchCar(string model)
        {
            using (var connection = new SqlConnection(ActiveConnectionString))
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
            using (var connection = new SqlConnection(ActiveConnectionString))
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
                    LogProcessing(clientIdentifier, "Cluster", $"Текущая БД: {(IsPrimaryAlive ? "PRIMARY" : "REPLICA")}");

                    using (var connection = new SqlConnection(ActiveConnectionString))
                    {
                        connection.Open();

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
                        if (!isAvailable)
                        {
                            LogProcessing(clientIdentifier, "CreateRental", "FAIL (Resource occupied)");
                            LogProcessing(clientIdentifier, "CreateRental", "UNLOCK");
                            return -1;
                        }

                        if (ProcessingDelayMs > 0) Thread.Sleep(ProcessingDelayMs);

                        int customerId = -1;
                        using (var cmd = connection.CreateCommand())
                        {
                            cmd.CommandText = "SELECT Id FROM Customers WHERE Name = @name";
                            cmd.Parameters.AddWithValue("@name", customerName);
                            var result = cmd.ExecuteScalar();
                            if (result != null) customerId = Convert.ToInt32(result);
                        }
                        if (customerId == -1) return -1;

                        using (var transaction = connection.BeginTransaction())
                        {
                            try
                            {
                                // SQL, rather than the process-local lock, arbitrates between Pods.
                                using (var reserve = connection.CreateCommand())
                                {
                                    reserve.Transaction = transaction;
                                    reserve.CommandText = "UPDATE Cars SET IsAvailable=0 WHERE Id=@id AND IsAvailable=1";
                                    reserve.Parameters.AddWithValue("@id", carId);
                                    if (reserve.ExecuteNonQuery() != 1)
                                    {
                                        transaction.Rollback();
                                        return -1;
                                    }
                                }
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
                                    throw new Exception("Искусственный сбой БД!");
                                }

                                using (var updateCmd = connection.CreateCommand())
                                {
                                    updateCmd.Transaction = transaction;
                                    updateCmd.CommandText = "UPDATE Cars SET IsAvailable = 0 WHERE Id = @carId";
                                    updateCmd.Parameters.AddWithValue("@carId", carId);
                                    updateCmd.ExecuteNonQuery();
                                }

                                transaction.Commit();
                                LogProcessing(clientIdentifier, "CreateRental", "COMMIT SUCCESS");

                                if (IsPrimaryAlive)
                                {
                                    try
                                    {
                                        ReplicateToReplica(carId, customerId, fromDate, toDate);
                                        LogProcessing(clientIdentifier, "Replication", "Данные скопированы в REPLICA");
                                    }
                                    catch (Exception ex)
                                    {
                                        LogProcessing(clientIdentifier, "Replication", $"Ошибка репликации после COMMIT: {ex.Message}");
                                    }
                                }

     
                                AppPublisher.Publish(new Event("RentalCreated", newRentalId, $"Car: {carModel}, Client: {customerName}"));
                                // ------------------------------------------

                                LogProcessing(clientIdentifier, "CreateRental", "UNLOCK");
                                return newRentalId;
                            }
                            catch (Exception ex)
                            {
                                transaction.Rollback();
                                LogProcessing(clientIdentifier, "CreateRental", $"ROLLBACK: {ex.Message}");
                                LogProcessing(clientIdentifier, "CreateRental", "UNLOCK");
                                return -1;
                            }
                        }
                    }
                }
            });
        }

        private void ReplicateToReplica(int carId, int customerId, DateTime fromDate, DateTime toDate)
        {
            using (var replicaConn = new SqlConnection(DatabaseHelper.ReplicaConnectionString))
            {
                replicaConn.Open();
                using (var transaction = replicaConn.BeginTransaction())
                {
                    var insertCmd = replicaConn.CreateCommand();
                    insertCmd.Transaction = transaction;
                    insertCmd.CommandText = "INSERT INTO Rentals (CarId, CustomerId, FromDate, ToDate, IsActive) VALUES (@carId, @customerId, @fromDate, @toDate, 1);";
                    insertCmd.Parameters.AddWithValue("@carId", carId);
                    insertCmd.Parameters.AddWithValue("@customerId", customerId);
                    insertCmd.Parameters.AddWithValue("@fromDate", fromDate.ToString("yyyy-MM-dd"));
                    insertCmd.Parameters.AddWithValue("@toDate", toDate.ToString("yyyy-MM-dd"));
                    insertCmd.ExecuteNonQuery();

                    var updateCmd = replicaConn.CreateCommand();
                    updateCmd.Transaction = transaction;
                    updateCmd.CommandText = "UPDATE Cars SET IsAvailable = 0 WHERE Id = @carId";
                    updateCmd.Parameters.AddWithValue("@carId", carId);
                    updateCmd.ExecuteNonQuery();

                    transaction.Commit();
                }
            }
        }

        public async Task<bool> ChangeRentalStatusAsync(int rentalId, string newStatus)
        {
            // Для изменения статуса аренды требуется КОНСЕНСУС распределенной системы
            string proposal = $"Rental_{rentalId}_Status_{newStatus}";

            // Запускаем голосование
            bool consensusAchieved = Cluster.ProposeValue(proposal);

            if (consensusAchieved)
            {
                // В реальной системе здесь был бы UPDATE базы данных.
                LogProcessing("System", "Consensus", $"Консенсус достигнут! Статус аренды {rentalId} изменен на {newStatus}");
                return true;
            }
            else
            {
                LogProcessing("System", "Consensus", $"ОТКАЗ! Нет большинства. Статус аренды {rentalId} НЕ изменен.");
                return false;
            }
        }

        public void FailNode(int nodeId) => Cluster.FailNode(nodeId);
        public void RestoreNode(int nodeId) => Cluster.RestoreNode(nodeId);
        public bool CancelRental(int rentalId) => FinishRental(rentalId, "RentalCancelled");
        public bool ReturnCar(int rentalId) => FinishRental(rentalId, "CarReturned");

        private bool FinishRental(int rentalId, string eventName)
        {
            lock (_syncLock)
            {
                using var connection = new SqlConnection(ActiveConnectionString);
                connection.Open();
                using var transaction = connection.BeginTransaction();
                using var command = connection.CreateCommand();
                command.Transaction = transaction;
                command.CommandText = @"UPDATE Rentals SET IsActive = 0 OUTPUT inserted.CarId
                    WHERE Id = @id AND IsActive = 1";
                command.Parameters.AddWithValue("@id", rentalId);
                var carId = command.ExecuteScalar();
                if (carId == null) { transaction.Rollback(); return false; }
                command.Parameters.Clear();
                command.CommandText = "UPDATE Cars SET IsAvailable = 1 WHERE Id = @carId";
                command.Parameters.AddWithValue("@carId", carId);
                command.ExecuteNonQuery();
                transaction.Commit();
                // The replica is a teaching simulation; keep its matching record in sync when possible.
                if (IsPrimaryAlive)
                {
                    try
                    {
                        using var replica = new SqlConnection(DatabaseHelper.ReplicaConnectionString);
                        replica.Open();
                        using var update = replica.CreateCommand();
                        update.CommandText = @"UPDATE Rentals SET IsActive=0 WHERE Id=@id;
                            UPDATE Cars SET IsAvailable=1 WHERE Id=@carId";
                        update.Parameters.AddWithValue("@id", rentalId);
                        update.Parameters.AddWithValue("@carId", carId);
                        update.ExecuteNonQuery();
                    }
                    catch (Exception ex) { LogProcessing("System", "Replication", ex.Message); }
                }
                AppPublisher.Publish(new Event(eventName, rentalId, $"Rental: {rentalId}"));
                LogProcessing("System", eventName, "COMMIT SUCCESS");
                return true;
            }
        }
    }
}
