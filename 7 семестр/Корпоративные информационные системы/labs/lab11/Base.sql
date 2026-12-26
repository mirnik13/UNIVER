USE master;
GO

IF DB_ID('ExternalDB_Lab') IS NOT NULL
BEGIN
    ALTER DATABASE ExternalDB_Lab SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE ExternalDB_Lab;
END
GO

CREATE DATABASE ExternalDB_Lab;
GO

USE ExternalDB_Lab;
GO

CREATE TABLE Контрагенты (
    Код NVARCHAR(10) PRIMARY KEY,
    Наименование NVARCHAR(100) NOT NULL,
    ИНН NVARCHAR(12),
    КПП NVARCHAR(9),
    ЮрАдрес NVARCHAR(200)
);

INSERT INTO Контрагенты (Код, Наименование, ИНН, КПП, ЮрАдрес)
VALUES
('000001', N'ООО "Ромашка"', '7701234567', '770101001', N'г. Минск, ул. Цветочная, 1'),
('000002', N'ЗАО "Берёзка"', '7707654321', '770102002', N'г. Минск, ул. Лесная, 10'),
('000003', N'ИП Иванов', '7712345678', NULL, N'г. Минск, ул. Ленина, 5');

CREATE TABLE Товары (
    Код NVARCHAR(10) PRIMARY KEY,
    Наименование NVARCHAR(100),
    Цена DECIMAL(10,2)
);

INSERT INTO Товары (Код, Наименование, Цена)
VALUES
('Т-001', N'Ноутбук', 45000),
('Т-002', N'Мышь', 1200),
('Т-003', N'Клавиатура', 2500);

ALTER TABLE Контрагенты ADD ДатаИзменения DATETIME2 NOT NULL DEFAULT GETDATE();
GO

UPDATE Контрагенты SET Наименование = N'ЗАО "Берёзка Плюс"', ДатаИзменения = GETDATE() WHERE Код = '000002';
GO