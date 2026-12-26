USE MIRON_MyBase;
GO

-- 1. Транзакция для добавления новых маршрутов и водителей
BEGIN TRY
    BEGIN TRANSACTION;
        -- Добавляем новых водителей
        INSERT INTO Маршрутчики(Фамилия_Водителя, Имя_Водителя, Отчество_Водителя, Стаж)
        VALUES (N'Иванов', N'Иван', N'Иванович', 5),
               (N'Петров', N'Пётр', N'Петрович', 3);
        
        -- Добавляем новые маршруты
        INSERT INTO Маршруты (Название_Маршрута, Дальность, Количество_Дней_В_Пути, Оплата)
        VALUES (N'Москва-Санкт-Петербург', 700, 2, 15000),
               (N'Москва-Казань', 800, 3, 18000);
        
    COMMIT TRANSACTION;
    PRINT 'Транзакция успешно завершена';
END TRY
BEGIN CATCH
    PRINT 'Ошибка: ' + ERROR_MESSAGE();
    IF @@TRANCOUNT > 0
        ROLLBACK TRANSACTION;
END CATCH;
GO

-- 2. Транзакция с точками сохранения для добавления перевозок
USE MIRON_MyBase;
GO

DECLARE @SavePoint NVARCHAR(32);
DECLARE @DriverID INT, @RouteID INT;

-- Получаем ID водителя и маршрута
SELECT @DriverID = ID_Водителя FROM Маршрутчики WHERE Фамилия_Водителя = 'Иванов';
SELECT @RouteID = ID_Маршрута FROM Маршруты WHERE Название_Маршрута = 'Москва-Санкт-Петербург';

BEGIN TRY
    BEGIN TRANSACTION;
       
        INSERT INTO Перевозки (Ключ_Отслеживания, Дата_Отправки, Дата_Возврата, ID_Водителя, ID_Маршрута, Цена)
        VALUES ('2023001', '2023-06-01', '2023-06-03', @DriverID, @RouteID, 15000);
        
        SET @SavePoint = 'AfterFirstInsert';
        SAVE TRANSACTION @SavePoint;
        
        
        SELECT @DriverID = ID_Водителя FROM Маршрутчики WHERE Фамилия_Водителя = 'Петров';
        INSERT INTO Перевозки (Ключ_Отслеживания, Дата_Отправки, Дата_Возврата, ID_Водителя, ID_Маршрута, Цена)
        VALUES ('2023002', '2023-06-05', '2023-06-08', @DriverID, @RouteID, 15000);
        
    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
	
    PRINT 'Ошибка: ' + ERROR_MESSAGE();
    IF @@TRANCOUNT > 0
    BEGIN
        PRINT 'Откат до точки сохранения: ' + @SavePoint;
        ROLLBACK TRANSACTION @SavePoint;
    END;
END CATCH;
GO

-- 3. Транзакция для обновления данных с проверкой ограничений


BEGIN TRY
    BEGIN TRANSACTION;
        
        UPDATE Маршрутчики
        SET Стаж = Стаж + 1 
        WHERE Фамилия_Водителя = 'Иванов';
        
        
        UPDATE Маршруты 
        SET Оплата = Оплата * 1.1 
        WHERE Название_Маршрута = 'Москва-Санкт-Петербург';
        
        
        IF EXISTS (SELECT 1 FROM Маршруты WHERE Оплата < 0)
        BEGIN
            RAISERROR('Оплата маршрута не может быть отрицательной', 16, 1);
        END
        
    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    PRINT 'Ошибка при обновлении данных: ' + ERROR_MESSAGE();
    IF @@TRANCOUNT > 0
        ROLLBACK TRANSACTION;
END CATCH;
GO

-- 4. Пример с разными уровнями изоляции (сессии A и B)
-- Сессия A (чтение неподтвержденных данных)
USE MIRON_MyBase;
GO

SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;
BEGIN TRANSACTION;
    SELECT 'Сессия A (READ UNCOMMITTED)' AS Сессия, 
           ID_Водителя, Фамилия_Водителя, Стаж
    FROM Маршрутчики
    WHERE Фамилия_Водителя = 'Иванов';
    
    -- Ждем, пока сессия B выполнит обновление
    WAITFOR DELAY '00:00:05';
    
    SELECT 'Сессия A после обновления' AS Сессия, 
           ID_Водителя, Фамилия_Водителя, Стаж
    FROM Маршрутчики
    WHERE Фамилия_Водителя = 'Иванов';
COMMIT TRANSACTION;
GO

-- Сессия B (обновление данных)
USE MIRON_MyBase;
GO

BEGIN TRANSACTION;
    SELECT 'Сессия B (начало)' AS Сессия, 
           ID_Водителя, Фамилия_Водителя, Стаж
    FROM Маршрутчики
    WHERE Фамилия_Водителя = 'Иванов';
    
    UPDATE Маршрутчики
    SET Стаж = Стаж + 1 
    WHERE Фамилия_Водителя = 'Иванов';
    
    -- Имитируем длительную операцию
    WAITFOR DELAY '00:00:03';
    
    ROLLBACK TRANSACTION;
    PRINT 'Сессия B: изменения отменены';
GO

-- 5. Вложенные транзакции для сложных операций
USE MIRON_MyBase;
GO

BEGIN TRANSACTION MainTran;
    PRINT 'Уровень вложенности: ' + CAST(@@TRANCOUNT AS VARCHAR);
    
    -- Добавляем нового водителя (исправлено название таблицы)
    INSERT INTO Маршрутчики (ID_Водителя,Фамилия_Водителя, Имя_Водителя, Отчество_Водителя, Стаж)
    VALUES (10001 ,N'Сидоров', N'Сидор', N'Сидорович', 2);
    
    -- Вложенная транзакция 1
    BEGIN TRANSACTION InnerTran1;
        PRINT 'Уровень вложенности: ' + CAST(@@TRANCOUNT AS VARCHAR);
        
        -- Добавляем новый маршрут
        INSERT INTO Маршруты (ID_Маршрута,  Название_Маршрута, Дальность, Количество_Дней_В_Пути, Оплата)
        VALUES (10002 ,N'Москва-Сочи', 1600, 5, 25000);
        
    COMMIT TRANSACTION InnerTran1;
    PRINT 'Вложенная транзакция 1 завершена';
    
    -- Вложенная транзакция 2 (исправлен тип данных для Ключ_Отслеживания)
    BEGIN TRANSACTION InnerTran2;
        PRINT 'Уровень вложенности: ' + CAST(@@TRANCOUNT AS VARCHAR);
        
        -- Добавляем перевозку
        DECLARE @NewDriverID INT = SCOPE_IDENTITY();
        DECLARE @NewRouteID INT = (SELECT MAX(ID_Маршрута) FROM Маршруты);
        
        INSERT INTO Перевозки (Ключ_Отслеживания, Дата_Отправки, ID_Водителя, ID_Маршрута, Цена)
        VALUES ('2023004', GETDATE(), @NewDriverID, @NewRouteID, 25000);
        
    COMMIT TRANSACTION InnerTran2;
    PRINT 'Вложенная транзакция 2 завершена';
    
COMMIT TRANSACTION MainTran;
PRINT 'Основная транзакция завершена';
GO
