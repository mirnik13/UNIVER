------------------------1
USE MIRON_MyBase
GO

CREATE OR ALTER PROCEDURE PpDRIVERS
AS 
BEGIN
    DECLARE @k INT = (SELECT COUNT(*) FROM Маршрутчики);
    SELECT Фамилия_Водителя, Имя_Водителя, Отчество_Водителя FROM Маршрутчики;
    RETURN @k; 
END;
GO

DECLARE @k INT = 0;
EXEC @k = PpDRIVERS;
PRINT 'КОЛИЧЕСТВО ВОДИТЕЛЕЙ -------- ' + CAST(@k AS VARCHAR(300));
GO

------------------------2 
CREATE OR ALTER PROCEDURE PpDRIVERS @p VARCHAR(50), @c INT OUTPUT
AS BEGIN
    DECLARE @k INT = (SELECT COUNT(*) FROM Маршрутчики);
    PRINT 'параметры: @p = ' + @p + ', @c = ' + CAST(@c AS VARCHAR(300));
    SELECT Фамилия_Водителя, Имя_Водителя, Отчество_Водителя, Стаж FROM Маршрутчики WHERE Фамилия_Водителя = @p;
    SET @c = @@ROWCOUNT;
    RETURN @k;
END;
GO

DECLARE @k INT = 0, @p NVARCHAR(50) = 'Иванов', @r INT = 0; 
EXEC @k = PpDRIVERS @p = @p, @c = @r OUTPUT;
PRINT N'Общее количество водителей = ' + CONVERT(NVARCHAR(10), @k);
PRINT N'Количество водителей с фамилией ' + @p + ' = ' + CONVERT(NVARCHAR(10), @r);
GO

------------------------3
CREATE OR ALTER PROCEDURE PpROUTES @p VARCHAR(50)
AS BEGIN
    SELECT * FROM Маршруты WHERE Название_Маршрута = @p;
END;
GO

CREATE TABLE #ROUTES_TEMP
(
    ID_Маршрута INT,
    Название_Маршрута VARCHAR(100),
    Расстояние_км DECIMAL(10,2),
    Длительность_дней INT,
    Оплата DECIMAL(10,2),
    Тип_маршрута VARCHAR(20)
);

INSERT INTO #ROUTES_TEMP EXEC PpROUTES @p = 'Маршрут 1';
SELECT * FROM #ROUTES_TEMP;
DROP TABLE #ROUTES_TEMP;
GO


------------------------4
CREATE OR ALTER PROCEDURE PpTRANSPORT_INSERT
    @driver_id INT,
    @route_id INT,
    @departure DATETIME,
    @return DATETIME = NULL,
    @status VARCHAR(20)
AS BEGIN 
BEGIN TRY
    -- Исправлено: количество столбцов соответствует количеству значений
    INSERT INTO Перевозки(Дата_отправки, Дата_возврата, ID_Водителя, ID_Маршрута, Цена)
    VALUES (@departure, @return, @driver_id, @route_id, @status);
END TRY
BEGIN CATCH
    PRINT 'Номер ошибки: ' + CAST(ERROR_NUMBER() AS VARCHAR(6));
    PRINT 'Сообщение: ' + ERROR_MESSAGE();
    PRINT 'Уровень: ' + CAST(ERROR_SEVERITY() AS VARCHAR(6));
    PRINT 'Метка: ' + CAST(ERROR_STATE() AS VARCHAR(8));
    PRINT 'Номер строки: ' + CAST(ERROR_LINE() AS VARCHAR(8));
    IF ERROR_PROCEDURE() IS NOT NULL
        PRINT 'Имя процедуры: ' + ERROR_PROCEDURE();
    RETURN -1;
END CATCH; 
END;
GO

DECLARE @rc INT; 
EXEC @rc = PpTRANSPORT_INSERT 
    @driver_id = 1, 
    @route_id = 1, 
    @departure = '2023-01-01 08:00', 
    @status = 'В пути';
PRINT 'Код ошибки: ' + CAST(@rc AS VARCHAR(3));
SELECT * FROM Перевозки;
GO

------------------------5
CREATE OR ALTER PROCEDURE pDRIVER_REPORT @p VARCHAR(50)
AS
BEGIN
    DECLARE @rc INT = 0;
    DECLARE @driver_name VARCHAR(100), @all_drivers VARCHAR(1000) = '';
    DECLARE zkDriver CURSOR LOCAL FOR 
    SELECT Фамилия_Водителя + ' ' + Имя_Водителя FROM Маршрутчики WHERE Фамилия_Водителя = @p;
    
    IF NOT EXISTS (SELECT 1 FROM Маршрутчики WHERE Фамилия_Водителя = @p)
        RAISERROR('Водитель с такой фамилией не найден', 11, 1);
    ELSE
    BEGIN TRY
        OPEN zkDriver;
        FETCH zkDriver INTO @driver_name;
        PRINT 'Водители:';
        WHILE @@FETCH_STATUS = 0
        BEGIN
            SET @all_drivers = RTRIM(@driver_name) + ', ' + @all_drivers;
            SET @rc = @rc + 1;
            FETCH zkDriver INTO @driver_name;
        END;
        PRINT @all_drivers;
        CLOSE zkDriver;
        RETURN @rc;
    END TRY
    BEGIN CATCH
        PRINT 'Ошибка в параметрах';
        IF ERROR_PROCEDURE() IS NOT NULL
            PRINT 'Имя: ' + ERROR_PROCEDURE();
        RETURN @rc;
    END CATCH;
END;
GO

DECLARE @rc1 INT;
EXEC @rc1 = pDRIVER_REPORT @p = 'Иванов';
PRINT 'Количество водителей: ' + CAST(@rc1 AS VARCHAR(3));
GO

------------------------6
CREATE OR ALTER PROCEDURE PpTRANSPORT_COMPLEX_INSERT
    @driver_id INT,
    @route_id INT,
    @departure DATETIME,
    @return DATETIME = NULL,
    @status VARCHAR(20),
    @last_name NVARCHAR(50),
    @first_name NVARCHAR(50),
    @middle_name NVARCHAR(50) = NULL,
    @experience INT,
    @hire_date DATE,
    @license_category NVARCHAR(10)
AS                                            
BEGIN
    DECLARE @rc INT = 1;
    BEGIN TRY
        SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;
        BEGIN TRAN;
        
        -- Исправлено: количество столбцов соответствует количеству значений
        INSERT INTO Маршрутчики(ID_Водителя, Фамилия_Водителя, Имя_Водителя, Отчество_Водителя, Стаж)
        VALUES (@driver_id, @last_name, @first_name, @middle_name, @experience);
        
        -- Добавляем перевозку
        EXEC @rc = PpTRANSPORT_INSERT 
            @driver_id = @driver_id, 
            @route_id = @route_id, 
            @departure = @departure, 
            @return = @return, 
            @status = @status;
        
        COMMIT TRAN;
        RETURN @rc;
    END TRY
    BEGIN CATCH
        PRINT N'Номер ошибки: ' + CAST(ERROR_NUMBER() AS VARCHAR(6));
        PRINT N'Сообщение: ' + ERROR_MESSAGE();
        PRINT N'Уровень: ' + CAST(ERROR_SEVERITY() AS VARCHAR(6));
        PRINT N'Метка: ' + CAST(ERROR_STATE() AS VARCHAR(8));
        PRINT N'Номер строки: ' + CAST(ERROR_LINE() AS VARCHAR(8));
        IF ERROR_PROCEDURE() IS NOT NULL
            PRINT N'Имя процедуры:' + ERROR_PROCEDURE();
        IF @@TRANCOUNT > 0 ROLLBACK;
        RETURN -1;
    END CATCH;
END;
GO

DECLARE @rc2 INT;                   
EXEC @rc2 = PpTRANSPORT_COMPLEX_INSERT
    @driver_id = 10,
    @route_id = 1,
    @departure = '2023-01-01 08:00',
    @status = 'В пути',
    @last_name = 'Петров',
    @first_name = 'Сергей',
    @middle_name = 'Иванович',
    @experience = 5,
    @hire_date = '2018-01-15',
    @license_category = 'D';
PRINT N'Код ошибки: ' + CAST(@rc2 AS VARCHAR(3));
GO