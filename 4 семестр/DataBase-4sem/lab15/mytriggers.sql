USE MIRON_MyBase;
GO


CREATE TABLE TRAudit
(
    id int IDENTITY,
    STMT varchar(20) CHECK (STMT IN ('INS', 'DEL', 'UPD')), 
    TRNAME varchar(50),
    CC varchar(300)
);
GO

-- Триггер для INSERT на таблицу Перевозки
CREATE TRIGGER TRПеревозкиINS ON Перевозки
AFTER INSERT
AS
BEGIN
    DECLARE @tracking_key int = (SELECT Ключ_Отслеживания FROM inserted),
            @departure_date date = (SELECT Дата_Отправки FROM inserted),
            @return_date date = (SELECT Дата_Возврата FROM inserted),
            @driver_id int = (SELECT ID_Водителя FROM inserted),
            @route_id int = (SELECT ID_Маршрута FROM inserted),
            @price decimal(10,2) = (SELECT Цена FROM inserted);

    DECLARE @resultingString nvarchar(300) = 
        CAST(@tracking_key AS nvarchar(10)) + '|' +
        CAST(@departure_date AS nvarchar(10)) + '|' +
        CAST(@return_date AS nvarchar(10)) + '|' +
        CAST(@driver_id AS nvarchar(10)) + '|' +
        CAST(@route_id AS nvarchar(10)) + '|' +
        CAST(@price AS nvarchar(20));
    
    INSERT INTO TRAudit(STMT, TRNAME, CC)
    VALUES ('INS', 'TRПеревозкиINS', @resultingString);
END;
GO


CREATE TRIGGER TRПеревозкиDEL ON Перевозки
AFTER DELETE
AS
BEGIN
    DECLARE @tracking_key int = (SELECT Ключ_Отслеживания FROM deleted),
            @departure_date date = (SELECT Дата_Отправки FROM deleted),
            @return_date date = (SELECT Дата_Возврата FROM deleted),
            @driver_id int = (SELECT ID_Водителя FROM deleted),
            @route_id int = (SELECT ID_Маршрута FROM deleted),
            @price decimal(10,2) = (SELECT Цена FROM deleted);

    DECLARE @resultingString nvarchar(300) = 
        CAST(@tracking_key AS nvarchar(10)) + '|' +
        CAST(@departure_date AS nvarchar(10)) + '|' +
        CAST(@return_date AS nvarchar(10)) + '|' +
        CAST(@driver_id AS nvarchar(10)) + '|' +
        CAST(@route_id AS nvarchar(10)) + '|' +
        CAST(@price AS nvarchar(20));
    
    INSERT INTO TRAudit(STMT, TRNAME, CC)
    VALUES ('DEL', 'TRПеревозкиDEL', @resultingString);
END;
GO


CREATE TRIGGER TRПеревозкиUPD ON Перевозки
AFTER UPDATE
AS
BEGIN
    
    DECLARE @new_tracking_key int = (SELECT Ключ_Отслеживания FROM inserted),
            @new_departure_date date = (SELECT Дата_Отправки FROM inserted),
            @new_return_date date = (SELECT Дата_Возврата FROM inserted),
            @new_driver_id int = (SELECT ID_Водителя FROM inserted),
            @new_route_id int = (SELECT ID_Маршрута FROM inserted),
            @new_price decimal(10,2) = (SELECT Цена FROM inserted);

    
    DECLARE @old_tracking_key int = (SELECT Ключ_Отслеживания FROM deleted),
            @old_departure_date date = (SELECT Дата_Отправки FROM deleted),
            @old_return_date date = (SELECT Дата_Возврата FROM deleted),
            @old_driver_id int = (SELECT ID_Водителя FROM deleted),
            @old_route_id int = (SELECT ID_Маршрута FROM deleted),
            @old_price decimal(10,2) = (SELECT Цена FROM deleted);

    DECLARE @resultingString nvarchar(600) = 
        'OLD:' + CAST(@old_tracking_key AS nvarchar(10)) + '|' +
        CAST(@old_departure_date AS nvarchar(10)) + '|' +
        CAST(@old_return_date AS nvarchar(10)) + '|' +
        CAST(@old_driver_id AS nvarchar(10)) + '|' +
        CAST(@old_route_id AS nvarchar(10)) + '|' +
        CAST(@old_price AS nvarchar(20)) + '|' +
        'NEW:' + CAST(@new_tracking_key AS nvarchar(10)) + '|' +
        CAST(@new_departure_date AS nvarchar(10)) + '|' +
        CAST(@new_return_date AS nvarchar(10)) + '|' +
        CAST(@new_driver_id AS nvarchar(10)) + '|' +
        CAST(@new_route_id AS nvarchar(10)) + '|' +
        CAST(@new_price AS nvarchar(20));
    
    INSERT INTO TRAudit(STMT, TRNAME, CC)
    VALUES ('UPD', 'TRПеревозкиUPD', @resultingString);
END;
GO


CREATE TRIGGER TRПеревозки ON Перевозки
AFTER INSERT, UPDATE, DELETE
AS
BEGIN
    DECLARE @ins int = (SELECT COUNT(*) FROM inserted),
            @del int = (SELECT COUNT(*) FROM deleted);

    DECLARE @new_tracking_key int,
            @new_departure_date date,
            @new_return_date date,
            @new_driver_id int,
            @new_route_id int,
            @new_price decimal(10,2);

    DECLARE @old_tracking_key int,
            @old_departure_date date,
            @old_return_date date,
            @old_driver_id int,
            @old_route_id int,
            @old_price decimal(10,2);

    DECLARE @resultingString nvarchar(600);
    DECLARE @stmt_type varchar(3);

    IF (@ins > 0 AND @del = 0) -- INSERT
    BEGIN
        SELECT @new_tracking_key = Ключ_Отслеживания,
               @new_departure_date = Дата_Отправки,
               @new_return_date = Дата_Возврата,
               @new_driver_id = ID_Водителя,
               @new_route_id = ID_Маршрута,
               @new_price = Цена
        FROM inserted;

        SET @resultingString = 
            CAST(@new_tracking_key AS nvarchar(10)) + '|' +
            CAST(@new_departure_date AS nvarchar(10)) + '|' +
            CAST(@new_return_date AS nvarchar(10)) + '|' +
            CAST(@new_driver_id AS nvarchar(10)) + '|' +
            CAST(@new_route_id AS nvarchar(10)) + '|' +
            CAST(@new_price AS nvarchar(20));
        
        SET @stmt_type = 'INS';
    END
    ELSE IF (@ins = 0 AND @del > 0) -- DELETE
    BEGIN
        SELECT @old_tracking_key = Ключ_Отслеживания,
               @old_departure_date = Дата_Отправки,
               @old_return_date = Дата_Возврата,
               @old_driver_id = ID_Водителя,
               @old_route_id = ID_Маршрута,
               @old_price = Цена
        FROM deleted;

        SET @resultingString = 
            CAST(@old_tracking_key AS nvarchar(10)) + '|' +
            CAST(@old_departure_date AS nvarchar(10)) + '|' +
            CAST(@old_return_date AS nvarchar(10)) + '|' +
            CAST(@old_driver_id AS nvarchar(10)) + '|' +
            CAST(@old_route_id AS nvarchar(10)) + '|' +
            CAST(@old_price AS nvarchar(20));
        
        SET @stmt_type = 'DEL';
    END
    ELSE IF (@ins > 0 AND @del > 0) -- UPDATE
    BEGIN
        SELECT @new_tracking_key = Ключ_Отслеживания,
               @new_departure_date = Дата_Отправки,
               @new_return_date = Дата_Возврата,
               @new_driver_id = ID_Водителя,
               @new_route_id = ID_Маршрута,
               @new_price = Цена
        FROM inserted;

        SELECT @old_tracking_key = Ключ_Отслеживания,
               @old_departure_date = Дата_Отправки,
               @old_return_date = Дата_Возврата,
               @old_driver_id = ID_Водителя,
               @old_route_id = ID_Маршрута,
               @old_price = Цена
        FROM deleted;

        SET @resultingString = 
            'OLD:' + CAST(@old_tracking_key AS nvarchar(10)) + '|' +
            CAST(@old_departure_date AS nvarchar(10)) + '|' +
            CAST(@old_return_date AS nvarchar(10)) + '|' +
            CAST(@old_driver_id AS nvarchar(10)) + '|' +
            CAST(@old_route_id AS nvarchar(10)) + '|' +
            CAST(@old_price AS nvarchar(20)) + '|' +
            'NEW:' + CAST(@new_tracking_key AS nvarchar(10)) + '|' +
            CAST(@new_departure_date AS nvarchar(10)) + '|' +
            CAST(@new_return_date AS nvarchar(10)) + '|' +
            CAST(@new_driver_id AS nvarchar(10)) + '|' +
            CAST(@new_route_id AS nvarchar(10)) + '|' +
            CAST(@new_price AS nvarchar(20));
        
        SET @stmt_type = 'UPD';
    END

    INSERT INTO TRAudit(STMT, TRNAME, CC)
    VALUES (@stmt_type, 'TRПеревозки', @resultingString);
END;
GO


CREATE TRIGGER TRDDLMIRON_MyBase ON DATABASE
FOR DDL_DATABASE_LEVEL_EVENTS 
AS
BEGIN
    DECLARE @table nvarchar(20) = EVENTDATA().value('(/EVENT_INSTANCE/ObjectName)[1]', 'nvarchar(20)'),
            @event nvarchar(20) = EVENTDATA().value('(/EVENT_INSTANCE/EventType)[1]', 'nvarchar(20)'),
            @object nvarchar(20) = EVENTDATA().value('(/EVENT_INSTANCE/ObjectType)[1]', 'nvarchar(20)');

    PRINT 'Объект: ' + @object;
    PRINT 'Название: ' + @table;
    PRINT 'Событие: ' + @event;

    IF (@event IN ('CREATE_TABLE', 'ALTER_TABLE', 'DROP_TABLE'))
    BEGIN
        RAISERROR('Выполнение запрещенной операции', 11, 1);
        PRINT 'Операция ' + @event + ' запрещена';
        ROLLBACK;
    END
END;
GO


INSERT INTO Перевозки (Ключ_Отслеживания, Дата_Отправки, Дата_Возврата, ID_Водителя, ID_Маршрута, Цена) 
VALUES (116, '2024-04-01', '2024-04-05', 1, 1, 55000);

UPDATE Перевозки SET Цена = 60000 WHERE Ключ_Отслеживания = 116;

DELETE FROM Перевозки WHERE Ключ_Отслеживания = 116;

GO


SELECT * FROM TRAudit;
GO