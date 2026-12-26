using System;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;
using System.Text.RegularExpressions;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using System.Configuration;
using Lab2;
using System.Linq;
using System.Text;
using System.ServiceProcess;
using System.Windows.Documents;

namespace Lab8ADO_WPF
{
    /// <summary>
    /// Логика взаимодействия для MainWindow.xaml
    /// </summary>
    public partial class MainWindow : Window
    {
        private SqlConnection conn;
        private PersonalBill pb = new PersonalBill();

        public MainWindow()
        {
            InitializeComponent();
        }

        private void Window_Loaded(object sender, RoutedEventArgs e)
        {
            try
            {
                conn = new SqlConnection(ConfigurationManager.ConnectionStrings["myConnection"].ConnectionString);
                conn.Open();
                BirthD_Picker.DisplayDateEnd = DateTime.Now.AddYears(-18);
                BirthD_Picker.DisplayDateStart = DateTime.Now.AddYears(-100);
                BirthD_Picker.SelectedDate = DateTime.Now.AddYears(-18).AddDays(-31);
                DateOfG.Text = $"Примерная дата выдачи \n {DateTime.Now.AddDays(7).ToShortDateString()}";
            }
            catch (Exception ex)
            {
                MessageBox.Show($"Ошибка при подключении к базе данных: {ex.Message}", "Ошибка",
                    MessageBoxButton.OK, MessageBoxImage.Error);
            }
        }

        private void CreateDatabaseTables()
        {
            try
            {
                // 1) Создаём БД, если её нет
                string masterConnectionString = ConfigurationManager.ConnectionStrings["myConnection"].ConnectionString
                    .Replace("Database=BANK", "Database=master"); 

                using (var masterConn = new SqlConnection(masterConnectionString))
                {
                    masterConn.Open();
                    using (var cmd = masterConn.CreateCommand())
                    {
                        cmd.CommandText = @"
                IF DB_ID('BANK') IS NULL
                BEGIN
                    PRINT 'Database not found. Creating database...';
                    EXEC('CREATE DATABASE [BANK]');
                END";
                        cmd.ExecuteNonQuery();
                    }
                }


                using (var conn = new SqlConnection(ConfigurationManager.ConnectionStrings["myConnection"].ConnectionString))
                {
                    conn.Open();
                    using (var cmd = conn.CreateCommand())
                    {
                        cmd.CommandText = @"
               


CREATE TABLE Owner (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    FIO NVARCHAR(100) NOT NULL,
    BirthDate DATE NOT NULL,
    PhoneNumber NVARCHAR(20) NOT NULL,
    Wallet NVARCHAR(3) NOT NULL CHECK (Wallet IN ('RUB', 'BYN', 'USD')),
    PassportInfo NVARCHAR(50) NOT NULL UNIQUE,
    RegistrationDate DATETIME DEFAULT GETDATE()
);
GO

-- Таблица лицевых счетов (PersonalBill)
CREATE TABLE PersonalBill (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    OwnerId INT NOT NULL FOREIGN KEY REFERENCES Owner(Id),
    FIO NVARCHAR(100) NOT NULL,
    SendDate DATE NOT NULL,
    StartBalance DECIMAL(18,2) NOT NULL,
    CurrentBalance DECIMAL(18,2) NOT NULL,
    Town NVARCHAR(50) NOT NULL,
    Services NVARCHAR(100),
    AccountNumber NVARCHAR(20) UNIQUE NOT NULL,
    IsActive BIT DEFAULT 1,
    CreatedDate DATETIME DEFAULT GETDATE()
);
GO

-- Таблица транзакций
CREATE TABLE Transactions (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    AccountId INT NOT NULL FOREIGN KEY REFERENCES PersonalBill(Id),
    TransactionDate DATETIME NOT NULL DEFAULT GETDATE(),
    Amount DECIMAL(18,2) NOT NULL,
    TransactionType NVARCHAR(20) NOT NULL CHECK (TransactionType IN ('Deposit', 'Withdrawal', 'Transfer', 'Payment')),
    Description NVARCHAR(200),
    RelatedAccountId INT NULL
);
GO

-- Таблица банковских услуг
CREATE TABLE BankServices (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    ServiceName NVARCHAR(50) NOT NULL,
    ServiceDescription NVARCHAR(200),
    MonthlyFee DECIMAL(10,2) DEFAULT 0,
    IsActive BIT DEFAULT 1
);
GO

-- Таблица связи счетов и услуг (многие-ко-многим)
CREATE TABLE AccountServices (
    AccountId INT NOT NULL FOREIGN KEY REFERENCES PersonalBill(Id),
    ServiceId INT NOT NULL FOREIGN KEY REFERENCES BankServices(Id),
    ActivationDate DATE NOT NULL DEFAULT GETDATE(),
    ExpirationDate DATE NULL,
    PRIMARY KEY (AccountId, ServiceId)
);
GO

-- Создание индексов для улучшения производительности
CREATE INDEX IX_Owner_FIO ON Owner(FIO);
CREATE INDEX IX_PersonalBill_FIO ON PersonalBill(FIO);
CREATE INDEX IX_PersonalBill_AccountNumber ON PersonalBill(AccountNumber);
CREATE INDEX IX_Transactions_AccountId ON Transactions(AccountId);
CREATE INDEX IX_Transactions_Date ON Transactions(TransactionDate);
GO

-- Создание хранимых процедур, которые используются в вашем приложении
CREATE PROCEDURE Find_bill_by_type
    @wallet NVARCHAR(3)
AS
BEGIN
    SELECT pb.* 
    FROM PersonalBill pb
    JOIN Owner o ON pb.OwnerId = o.Id
    WHERE o.Wallet = @wallet
    ORDER BY pb.FIO;
END;
GO

CREATE PROCEDURE Find_bill_By_Surname
    @srnm NVARCHAR(100)
AS
BEGIN
    SELECT * 
    FROM PersonalBill
    WHERE FIO LIKE @srnm + '%'
    ORDER BY FIO;
END;
GO

-- Заполнение таблицы банковских услуг тестовыми данными
INSERT INTO BankServices (ServiceName, ServiceDescription, MonthlyFee)
VALUES 
    ('Banking', 'Базовое банковское обслуживание', 0),
    ('Credit', 'Кредитные услуги', 0),
    ('Deposit', 'Депозитные счета', 0),
    ('Insurance', 'Страховые продукты', 500),
    ('Investment', 'Инвестиционные услуги', 1000);
GO

-- Триггер для автоматического обновления текущего баланса
CREATE TRIGGER UpdateBalance
ON Transactions
AFTER INSERT
AS
BEGIN
    UPDATE pb
    SET pb.CurrentBalance = pb.CurrentBalance + 
        CASE 
            WHEN i.TransactionType = 'Withdrawal' THEN -i.Amount
            ELSE i.Amount
        END
    FROM PersonalBill pb
    JOIN inserted i ON pb.Id = i.AccountId;
END;
GO
                ";

                        cmd.ExecuteNonQuery();
                        MessageBox.Show("База данных и таблицы успешно созданы и настроены!",
                            "Успех", MessageBoxButton.OK, MessageBoxImage.Information);
                    }
                }
            }
            catch (Exception ex)
            {
                MessageBox.Show($"Ошибка при создании таблиц: {ex.Message}",
                    "Ошибка", MessageBoxButton.OK, MessageBoxImage.Error);
            }
        }

        private DataTable GetDataFromDatabase(string query)
        {
            DataTable dataTable = new DataTable();
            try
            {
                using (SqlDataAdapter adapter = new SqlDataAdapter(query, conn))
                {
                    adapter.Fill(dataTable);
                }
            }
            catch (Exception ex)
            {
                MessageBox.Show($"Ошибка при получении данных: {ex.Message}",
                    "Ошибка", MessageBoxButton.OK, MessageBoxImage.Error);
            }
            return dataTable;
        }

        private void Show_all_Click(object sender, RoutedEventArgs e)
        {
            DataTable dataTable = GetDataFromDatabase("SELECT * FROM PersonalBill");
            dgResults.ItemsSource = dataTable.DefaultView;
        }

        private void SortByNum_Click(object sender, RoutedEventArgs e)
        {
            DataTable dataTable = GetDataFromDatabase("SELECT * FROM PersonalBill ORDER BY Id ASC");
            dgResults.ItemsSource = dataTable.DefaultView;
        }

        private void SortByFIO_Click(object sender, RoutedEventArgs e)
        {
            DataTable dataTable = GetDataFromDatabase("SELECT * FROM Owner ORDER BY FIO ASC");
            dgResults.ItemsSource = dataTable.DefaultView;
        }

        private void Delete_Click(object sender, RoutedEventArgs e)
        {
            if (string.IsNullOrWhiteSpace(NumToDelete.Text))
            {
                MessageBox.Show("Введите ФИО для удаления", "Ошибка",
                    MessageBoxButton.OK, MessageBoxImage.Warning);
                return;
            }

            try
            {
                using (SqlCommand command = new SqlCommand())
                {
                    command.Connection = conn;
                    command.CommandText = "DELETE FROM PersonalBill WHERE FIO LIKE @fio + '%'; " +
                                         "DELETE FROM Owner WHERE FIO LIKE @fio + '%'";
                    command.Parameters.AddWithValue("@fio", NumToDelete.Text);
                    int rowsAffected = command.ExecuteNonQuery();

                    MessageBox.Show($"Удалено {rowsAffected} записей", "Результат",
                        MessageBoxButton.OK, MessageBoxImage.Information);
                }
            }
            catch (SqlException ex)
            {
                StringBuilder errorMsg = new StringBuilder();
                foreach (SqlError err in ex.Errors)
                {
                    errorMsg.AppendLine(err.Message);
                }
                MessageBox.Show(errorMsg.ToString(), "Ошибка", MessageBoxButton.OK, MessageBoxImage.Error);
            }
            finally
            {
                Show_all_Click(sender, e);
            }
        }

        private void Create_Click(object sender, RoutedEventArgs e)
        {
            if (string.IsNullOrWhiteSpace(FIO_Container.Text) ||
                string.IsNullOrWhiteSpace(Pasport_Container.Text))
            {
                MessageBox.Show("Заполните все обязательные поля", "Ошибка",
                    MessageBoxButton.OK, MessageBoxImage.Warning);
                return;
            }

            this.pb.owner.FIO = FIO_Container.Text;
            this.pb.owner.PassportInfo = Pasport_Container.Text;

            try
            {
                using (SqlCommand command = new SqlCommand())
                {
                    command.Connection = conn;
                    command.Transaction = conn.BeginTransaction();

                    try
                    {
                        // Вставка в таблицу Owner
                        command.CommandText = @"INSERT INTO Owner (FIO, BirthDate, PhoneNumber, Wallet, PassportInfo) 
                                              VALUES (@FIO, @BirthDate, @PhoneNumber, @Wallet, @PassportInfo);
                                              SELECT SCOPE_IDENTITY();";
                        command.Parameters.AddWithValue("@FIO", pb.owner.FIO);
                        command.Parameters.AddWithValue("@BirthDate", pb.owner.birthDate);
                        command.Parameters.AddWithValue("@PhoneNumber", pb.owner.phoneNumber);
                        command.Parameters.AddWithValue("@Wallet", pb.owner.wallet);
                        command.Parameters.AddWithValue("@PassportInfo", pb.owner.PassportInfo);

                        int ownerId = Convert.ToInt32(command.ExecuteScalar());

                        // Вставка в таблицу PersonalBill
                        command.CommandText = @"INSERT INTO PersonalBill (OwnerId, FIO, SendDate, StartBalance, CurrentBalance, Town, Services)
                                            VALUES (@OwnerId, @FIO, @SendDate, @StartBalance, @StartBalance, @Town, @Services)";
                        command.Parameters.Clear();
                        command.Parameters.AddWithValue("@OwnerId", ownerId);
                        command.Parameters.AddWithValue("@FIO", pb.owner.FIO);
                        command.Parameters.AddWithValue("@SendDate", pb.sendDate);
                        command.Parameters.AddWithValue("@StartBalance", pb.startBalance);
                        command.Parameters.AddWithValue("@Town", pb.town);
                        command.Parameters.AddWithValue("@Services", pb.services ?? (object)DBNull.Value);

                        int rowsAffected = command.ExecuteNonQuery();

                        if (rowsAffected == 1)
                        {
                            command.Transaction.Commit();
                            MessageBox.Show("Счет успешно создан!", "Успех",
                                MessageBoxButton.OK, MessageBoxImage.Information);
                            pb = new PersonalBill();
                        }
                        else
                        {
                            command.Transaction.Rollback();
                            MessageBox.Show("Не удалось создать счет", "Ошибка",
                                MessageBoxButton.OK, MessageBoxImage.Error);
                        }
                    }
                    catch
                    {
                        command.Transaction.Rollback();
                        throw;
                    }
                }
            }
            catch (SqlException ex)
            {
                StringBuilder errorMsg = new StringBuilder();
                foreach (SqlError err in ex.Errors)
                {
                    errorMsg.AppendLine(err.Message);
                }
                MessageBox.Show(errorMsg.ToString(), "Ошибка", MessageBoxButton.OK, MessageBoxImage.Error);
            }
        }

        private void Town_Box_SelectionChanged(object sender, SelectionChangedEventArgs e)
        {
            if (e.AddedItems.Count > 0)
            {
                this.pb.town = ((ComboBoxItem)e.AddedItems[0]).Content.ToString();
            }
        }

        private void RUB_Checked(object sender, RoutedEventArgs e)
        {
            RadioButton radioButton = sender as RadioButton;
            if (radioButton != null && radioButton.IsChecked == true)
            {
                this.pb.owner.wallet = radioButton.Name;
            }
        }

        private void BirthD_Picker_SelectedDateChanged(object sender, SelectionChangedEventArgs e)
        {
            if (BirthD_Picker.SelectedDate.HasValue)
            {
                this.pb.owner.birthDate = BirthD_Picker.SelectedDate.Value;
                this.pb.sendDate = DateTime.Today.AddDays(7);
            }
        }


        private void TextBox_TextChanged(object sender, TextChangedEventArgs e)
        {
            this.pb.owner.phoneNumber = ((TextBox)sender).Text;
        }

        private void FIO_Container_PreviewTextInput(object sender, TextCompositionEventArgs e)
        {
            Regex regex = new Regex("[^a-zA-Zа-яА-Я\\-]+");
            e.Handled = regex.IsMatch(e.Text);
        }

        private void Pasport_Container_PreviewTextInput(object sender, TextCompositionEventArgs e)
        {
            Regex regex = new Regex("[^a-zA-Zа-яА-Я0-9]+");
            e.Handled = regex.IsMatch(e.Text);
        }

        private void Banking_Checked(object sender, RoutedEventArgs e)
        {
            CheckBox cb = (CheckBox)sender;
            if (cb.IsChecked == true)
            {
                this.pb.services = cb.Content.ToString();
            }
        }

        private void Show_all_owners_Click(object sender, RoutedEventArgs e)
        {
            DataTable dataTable = GetDataFromDatabase("SELECT * FROM Owner");
            dgResults.ItemsSource = dataTable.DefaultView;
        }

        private void Wallet_Search_tb_PreviewTextInput(object sender, TextCompositionEventArgs e)
        {
            e.Handled = !e.Text.All(char.IsLetter);
        }

        private void Wallet_Search_Click(object sender, RoutedEventArgs e)
        {
            if (string.IsNullOrWhiteSpace(Wallet_Search_tb.Text))
            {
                MessageBox.Show("Введите тип валюты для поиска", "Ошибка",
                    MessageBoxButton.OK, MessageBoxImage.Warning);
                return;
            }

            DataTable dataTable = GetDataFromDatabase(
                $"EXEC Find_bill_by_type @wallet = '{Wallet_Search_tb.Text}'");
            dgResults.ItemsSource = dataTable.DefaultView;
        }

        private void FIO_Search_Click(object sender, RoutedEventArgs e)
        {
            if (string.IsNullOrWhiteSpace(FIO_SEARCH_TB.Text))
            {
                MessageBox.Show("Введите фамилию для поиска", "Ошибка",
                    MessageBoxButton.OK, MessageBoxImage.Warning);
                return;
            }

            DataTable dataTable = GetDataFromDatabase(
                $"EXEC Find_bill_By_Surname @srnm = '{FIO_SEARCH_TB.Text}'");
            dgResults.ItemsSource = dataTable.DefaultView;
        }

        private void CreateTablesBtn_Click(object sender, RoutedEventArgs e)
        {
            CreateDatabaseTables();
        }

        private void Window_Closing(object sender, System.ComponentModel.CancelEventArgs e)
        {
            if (conn != null && conn.State == ConnectionState.Open)
            {
                conn.Close();
                conn.Dispose();
            }
        }
    }
}