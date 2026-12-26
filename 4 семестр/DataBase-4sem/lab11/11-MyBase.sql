USE MIRON_MyBase;
GO

-- 1. Базовый пример курсора (по умолчанию - динамический)
DECLARE @routeName NVARCHAR(50), @result NVARCHAR(MAX) = '';
DECLARE RouteCursor CURSOR FOR 
    SELECT Название_Маршрута FROM Маршруты;

OPEN RouteCursor;

FETCH NEXT FROM RouteCursor INTO @routeName;
PRINT 'Список маршрутов:';


WHILE @@FETCH_STATUS = 0  -- Пока есть данные для выборки
BEGIN 
    
    SET @result = @routeName + ', ' + @result;
    
    FETCH NEXT FROM RouteCursor INTO @routeName;
END;

-- Выводим результат
PRINT @result;

CLOSE RouteCursor;
DEALLOCATE RouteCursor;
GO

declare @routename nvarchar(50), @result nvarchar(max)='';
declare RouteCursor cursor for 
select Название_маршрута from Маршруты;
open routecursor;

fetch RouteCursor into @routename;
print @result;

close RouteCursor;
deallocate RouteCursor;
go

-- 2. Пример локального курсора (видим только в текущем пакете)
DECLARE LocalRouteCursor CURSOR LOCAL FOR 
    SELECT Название_Маршрута, Дальность FROM Маршруты;

DECLARE @name NVARCHAR(50), @distance DECIMAL(10,2);

OPEN LocalRouteCursor;

FETCH NEXT FROM LocalRouteCursor INTO @name, @distance;

PRINT '1. ' + @name + ' - ' + CAST(@distance AS NVARCHAR(10)) + ' км';
GO  -- После GO локальный курсор автоматически освобождается

-- 3. Пример глобального курсора (виден в других пакетах)
DECLARE GlobalRouteCursor CURSOR GLOBAL FOR 
    SELECT Название_Маршрута, Оплата FROM Маршруты;


DECLARE @name NVARCHAR(50), @price DECIMAL(10,2);

OPEN GlobalRouteCursor;

FETCH NEXT FROM GlobalRouteCursor INTO @name, @price;

PRINT '1. ' + @name + ' - ' + CAST(@price AS NVARCHAR(10)) + ' руб.';
GO

-- 4. Продолжение работы с глобальным курсором (в следующем пакете)
DECLARE @name NVARCHAR(50), @price DECIMAL(10,2);
-- Получаем следующую строку (курсор остается открытым)
FETCH NEXT FROM GlobalRouteCursor INTO @name, @price;

PRINT '2. ' + @name + ' - ' + CAST(@price AS NVARCHAR(10)) + ' руб.';

CLOSE GlobalRouteCursor;
DEALLOCATE GlobalRouteCursor;
GO

-- 5. Статический курсор (не видит изменения данных после открытия)
DECLARE @routeName NVARCHAR(50), @driverName NVARCHAR(100);
-- Создаем статический курсор с JOIN трех таблиц
DECLARE StaticCursor CURSOR LOCAL STATIC FOR 
    SELECT М.Название_Маршрута, В.Фамилия_Водителя + ' ' + В.Имя_Водителя
    FROM Маршруты М
    JOIN Перевозки П ON М.ID_Маршрута = П.ID_Маршрута
    JOIN Маршрутчики В ON П.ID_Водителя = В.ID_Водителя;


OPEN StaticCursor;

PRINT 'Количество строк: ' + CAST(@@CURSOR_ROWS AS NVARCHAR(10));


INSERT INTO Перевозки (Ключ_отслеживания, Дата_отправки, ID_Маршрута, ID_Водителя, Цена)
VALUES ('TRACK001', GETDATE(), 1, 1, 5000);


FETCH NEXT FROM StaticCursor INTO @routeName, @driverName;
WHILE @@FETCH_STATUS = 0
BEGIN
    
    PRINT @routeName + ' - ' + @driverName;
    FETCH NEXT FROM StaticCursor INTO @routeName, @driverName;
END;

CLOSE StaticCursor;
GO

-- 6. Динамический курсор (видит изменения данных после открытия)
DECLARE DynamicCursor CURSOR LOCAL DYNAMIC FOR 
    SELECT М.Название_Маршрута, В.Фамилия_Водителя + ' ' + В.Имя_Водителя
    FROM Маршруты М
    JOIN Перевозки П ON М.ID_Маршрута = П.ID_Маршрута
    JOIN Маршрутчики В ON П.ID_Водителя = В.ID_Водителя;


OPEN DynamicCursor;

PRINT 'Количество строк: ' + CAST(@@CURSOR_ROWS AS NVARCHAR(10));


INSERT INTO Перевозки (Ключ_отслеживания, Дата_отправки, ID_Маршрута, ID_Водителя, Цена)
VALUES ('TRACK002', GETDATE(), 2, 2, 6000);


FETCH NEXT FROM DynamicCursor INTO @routeName, @driverName;
WHILE @@FETCH_STATUS = 0
BEGIN
    
    PRINT @routeName + ' - ' + @driverName;
    FETCH NEXT FROM DynamicCursor INTO @routeName, @driverName;
END;

CLOSE DynamicCursor;
GO

-- 7. Прокручиваемый курсор (позволяет перемещаться в любом направлении)
DECLARE @rowNum INT, @routeName NVARCHAR(50), @distance DECIMAL(10,2);

DECLARE ScrollCursor CURSOR LOCAL DYNAMIC SCROLL FOR 
    SELECT ROW_NUMBER() OVER (ORDER BY Название_Маршрута) AS N, 
           Название_Маршрута, 
           Дальность 
    FROM Маршруты;


OPEN ScrollCursor;
-- Переходим к последней записи
FETCH LAST FROM ScrollCursor INTO @rowNum, @routeName, @distance;
PRINT 'Последняя строка: ' + CAST(@rowNum AS NVARCHAR(10)) + ' ' + @routeName + ' ' + CAST(@distance AS NVARCHAR(10)) + ' км';

-- Переходим к первой записи
FETCH FIRST FROM ScrollCursor INTO @rowNum, @routeName, @distance;
PRINT 'Первая строка: ' + CAST(@rowNum AS NVARCHAR(10)) + ' ' + @routeName + ' ' + CAST(@distance AS NVARCHAR(10)) + ' км';

-- Переходим к абсолютной позиции 3
FETCH ABSOLUTE 3 FROM ScrollCursor INTO @rowNum, @routeName, @distance;
PRINT 'Третья строка: ' + CAST(@rowNum AS NVARCHAR(10)) + ' ' + @routeName + ' ' + CAST(@distance AS NVARCHAR(10)) + ' км';

-- Переходим на 2 строки вперед от текущей позиции
FETCH RELATIVE 2 FROM ScrollCursor INTO @rowNum, @routeName, @distance;
PRINT 'Две строки вперед: ' + CAST(@rowNum AS NVARCHAR(10)) + ' ' + @routeName + ' ' + CAST(@distance AS NVARCHAR(10)) + ' км';


CLOSE ScrollCursor;
DEALLOCATE ScrollCursor;
GO

-- 8. Курсор для обновления и удаления данных (FOR UPDATE)
DECLARE @routeName NVARCHAR(50), @price DECIMAL(10,2), @id INT;

DECLARE UpdateCursor CURSOR LOCAL DYNAMIC 
    FOR SELECT ID_Маршрута, Название_Маршрута, Оплата FROM Маршруты FOR UPDATE;


OPEN UpdateCursor;

FETCH NEXT FROM UpdateCursor INTO @id, @routeName, @price;
PRINT 'Выбрано для обновления: ' + @routeName + ' - ' + CAST(@price AS NVARCHAR(10));


UPDATE Маршруты SET Оплата = Оплата * 1.1 WHERE CURRENT OF UpdateCursor;

-- Получаем следующую строку
FETCH NEXT FROM UpdateCursor INTO @id, @routeName, @price;
PRINT 'Выбрано для удаления: ' + @routeName;
-- Удаляем текущую строку курсора
DELETE FROM Маршруты WHERE CURRENT OF UpdateCursor;


CLOSE UpdateCursor;
DEALLOCATE UpdateCursor;


SELECT ID_Маршрута, Название_Маршрута, Оплата from Маршруты;
GO

-- 9. Практический пример: удаление маршрутов с малой дальностью
DECLARE @id INT, @routeName NVARCHAR(50), @distance DECIMAL(10,2);

DECLARE DeleteCursor CURSOR DYNAMIC GLOBAL FOR
    SELECT ID_Маршрута, Название_Маршрута, Дальность FROM Маршруты FOR UPDATE;


OPEN DeleteCursor;

FETCH NEXT FROM DeleteCursor INTO @id, @routeName, @distance;

WHILE @@FETCH_STATUS = 0
BEGIN
    
    PRINT 'Маршрут: ' + @routeName + ' - ' + CAST(@distance AS NVARCHAR(10)) + ' км';
    
    
    IF @distance < 100
    BEGIN
        PRINT 'Удаляем маршрут с малой дальностью: ' + @routeName;
        
        DELETE FROM Маршруты WHERE CURRENT OF DeleteCursor;
    END
    
    
    FETCH NEXT FROM DeleteCursor INTO @id, @routeName, @distance;
END;

CLOSE DeleteCursor;
DEALLOCATE DeleteCursor;
GO

-- 10. Практический пример: обновление оплаты для определенных маршрутов
DECLARE TaskCursor CURSOR GLOBAL DYNAMIC FOR 
    SELECT ID_Маршрута, Название_Маршрута, Оплата FROM Маршруты FOR UPDATE;

-- Объявляем переменные
DECLARE @id INT, @name NVARCHAR(50), @payment DECIMAL(10,2);
-- Открываем курсор
OPEN TaskCursor;
-- Получаем первую строку
FETCH NEXT FROM TaskCursor INTO @id, @name, @payment;
-- Цикл по всем строкам
WHILE @@FETCH_STATUS = 0
BEGIN
    -- Выводим информацию о маршруте
    PRINT @name + ' - ' + CAST(@payment AS NVARCHAR(20)) + ' руб.';
    
    -- Проверяем условие для обновления
    IF @name LIKE '%междугородний%'
    BEGIN
        -- Увеличиваем оплату на 15% для текущей строки курсора
        UPDATE Маршруты SET Оплата = Оплата * 1.15 WHERE CURRENT OF TaskCursor;
        PRINT 'Повышение оплаты на 15% для междугородних маршрутов';
    END
    
    -- Получаем следующую строку
    FETCH NEXT FROM TaskCursor INTO @id, @name, @payment;
END;
-- Закрываем и освобождаем курсор
CLOSE TaskCursor;
DEALLOCATE TaskCursor;

-- Проверяем изменения
SELECT Название_Маршрута, Оплата FROM Маршруты;
GO