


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