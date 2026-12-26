
ALTER TABLE [REVIEW] NOCHECK CONSTRAINT ALL;
ALTER TABLE [ORDER] NOCHECK CONSTRAINT ALL;
ALTER TABLE [DRIVER_CAR] NOCHECK CONSTRAINT ALL;
ALTER TABLE [CLIENT] NOCHECK CONSTRAINT ALL;
ALTER TABLE [DRIVER] NOCHECK CONSTRAINT ALL;
ALTER TABLE [CarModels] NOCHECK CONSTRAINT ALL;
DELETE FROM [REVIEW];
DELETE FROM [ORDER];
DELETE FROM[DRIVER_CAR];
DELETE FROM [CLIENT];
DELETE FROM [DRIVER];
DELETE FROM [CarModels];


DBCC CHECKIDENT ('ORDER', RESEED, 0);
DBCC CHECKIDENT ('CLIENT', RESEED, 0);
DBCC CHECKIDENT ('DRIVER', RESEED, 0);
DBCC CHECKIDENT ('CarModels', RESEED, 0);


ALTER TABLE [REVIEW] CHECK CONSTRAINT ALL;
ALTER TABLE [ORDER] CHECK CONSTRAINT ALL;
ALTER TABLE [DRIVER_CAR] CHECK CONSTRAINT ALL;
ALTER TABLE [CLIENT] CHECK CONSTRAINT ALL;
ALTER TABLE [DRIVER] CHECK CONSTRAINT ALL;
ALTER TABLE [CarModels] CHECK CONSTRAINT ALL;

--вставка


INSERT INTO CLIENT (NAME, SURNAME, ADDRESS, PHONE_NUMBER, EMAIL) VALUES 
('Иван', 'Иванов', 'Москва, Россия', '+79991234567', 'ivan@mail.ru'),
('Петр', 'Петров', 'Санкт-Петербург, Россия', '+79997654321', 'petr@mail.ru'),
('Anna', 'Smith', 'Berlin, Germany', '+4915200000', 'anna@mail.com'),
('John', 'Doe', 'Frankfurt, Germany', '+4915300000', 'john@mail.com');


INSERT INTO DRIVER (NAME, SURNAME, LICENSE, PHONE_NUMBER, EMAIL, MANAGER_HIERARCHY) VALUES 
('Алексей', 'Смирнов', 111222, '+79001112233', 'alex@taxi.com', '/'),
('Борис', 'Джонсон', 333444, '+447001112233', 'boris@taxi.com', '/1/'),
('Григорий', 'Лепс', 555666, '+79009998877', 'grigory@taxi.com', '/2/');


INSERT INTO CarModels (model, company, class, cost) VALUES 
('Solaris', 'Hyundai', 'Economy', 15000.00),
('Camry', 'Toyota', 'Comfort', 25000.00),
('S-Class', 'Mercedes-Benz', 'Business', 80000.00);


INSERT INTO DRIVER_CAR (DRIVER_ID, CAR_ID, DATE) VALUES 
(1, 1, '20220101 10:00:00'),
(2, 2, '20220515 12:00:00'),
(3, 3, '20230110 09:00:00');


INSERT INTO [ORDER] (CLIENT_ID, DRIVER_ID, INFO, DATETIME, COST, DESTINATION, ARRIVAL) VALUES

(1, 3, 'Business meeting',   '20220817 10:30:00', 250.00, 'Frankfurt', 'Saint Petersburg'),
(1, 3, 'Business meeting 2', '20220910 10:30:00', 250.00, 'Frankfurt', 'Saint Petersburg'),
(3, 3, 'Night out',          '20231121 20:00:00', 150.00, 'Potsdamer Platz', 'Berlin City Hall'),


(2, 1, 'Airport pickup',     '20230618 12:30:00', 100.00, 'Frankfurt Airport', 'Hotel Grand'),
(2, 1, 'Airport pickup 2',   '20230718 12:30:00', 100.00, 'Frankfurt Airport', 'Hotel Grand'), 
(2, 1, 'Airport pickup 3',   '20230818 12:30:00', 100.00, 'Frankfurt Airport', 'Hotel Grand'),


(3, 2, 'Home delivery',      '20230119 14:30:00', 30.00,  'Tauentzienstraße 17', 'Tauentzienstraße 17'),
(1, 2, 'City tour',          '20230320 16:00:00', 500.00, 'Berlin City Hall', 'Alexanderplatz');


SELECT * FROM [ORDER];








--------------------------------

select * from [ORDER];

-- 3 Вычисление итогов предоставленных услуг помесячно, за квартал, за полгода, за год.
--(grouping sets)

SELECT 
    YEAR(DATETIME) AS [Год],
    (DATEPART(QUARTER, DATETIME) - 1) / 2 + 1 AS [Полугодие],
    DATEPART(QUARTER, DATETIME) AS [Квартал],
    MONTH(DATETIME) AS [Месяц],
    SUM(COST) AS [Итоговая сумма (Объем услуг)],
    COUNT(ID) AS[Количество заказов]
FROM [ORDER]
GROUP BY GROUPING SETS (
    (YEAR(DATETIME), MONTH(DATETIME)),                               -- Помесячно
    (YEAR(DATETIME), DATEPART(QUARTER, DATETIME)),                   -- За квартал
    (YEAR(DATETIME), (DATEPART(QUARTER, DATETIME) - 1) / 2 + 1),     -- За полгода
    (YEAR(DATETIME))                                                 -- За год
);



-- 4 Вычисление итогов предоставленных услуг за определенный период:
--объем услуг;
--сравнение их с общим объемом услуг (в %);
--сравнение с максимальным объемом услуг (в %).
WITH MonthlyTotals AS (--год-месяц-выручка
    SELECT 
        YEAR(DATETIME) AS [Year],
        MONTH(DATETIME) AS [Month],
        SUM(COST) AS TotalCost
    FROM [ORDER]
    WHERE DATETIME BETWEEN '2023-01-01' AND '2023-31-12' --
    GROUP BY YEAR(DATETIME), MONTH(DATETIME)
)
SELECT 
    [Year] AS[Год],
    [Month] AS [Месяц],
    TotalCost AS [Объем услуг],
    (TotalCost * 100.0) / SUM(TotalCost) OVER () AS [% от общего объема],--овер
    (TotalCost * 100.0) / MAX(TotalCost) OVER () AS [% от макс. объема]
FROM MonthlyTotals;


--5.	Премонстрируйте применение функции ранжирования ROW_NUMBER() 
--для разбиения результатов запроса на страницы (по 20 строк на каждую страницу).
--------
DECLARE @PageNumber INT = 1; 
DECLARE @RowsPerPage INT = 20; 

WITH PagedOrders AS (
    SELECT 
        ID, CLIENT_ID, DRIVER_ID, DATETIME, COST, DESTINATION,
        ROW_NUMBER() OVER (ORDER BY DATETIME DESC) AS RowNum
    FROM [ORDER]
)
SELECT * 
FROM PagedOrders
WHERE RowNum BETWEEN (@PageNumber - 1) * @RowsPerPage + 1 
                 AND @PageNumber * @RowsPerPage;

--6.	Продемонстрируйте применение функции ранжирования ROW_NUMBER() для удаления дубликатов.

WITH DuplicateCTE AS (
    SELECT 
        ID,
        ROW_NUMBER() OVER (
   
            PARTITION BY CLIENT_ID, DRIVER_ID, INFO, DATETIME, COST, DESTINATION, ARRIVAL 
            ORDER BY ID ASC 
        ) AS RowNum
    FROM [ORDER]
) 
SELECT * FROM DuplicateCTE WHERE RowNum > 1;
-- DELETE FROM DuplicateCTE WHERE RowNum > 1;
--7 Вернуть для каждого клиента направления последних 6 заказов.
WITH RankedOrders AS (
    SELECT 
        CLIENT_ID, 
        DESTINATION, 
        ARRIVAL,
        DATETIME,
        ROW_NUMBER() OVER(PARTITION BY CLIENT_ID ORDER BY DATETIME DESC) AS OrderRank
    FROM [ORDER]
)
SELECT 
    CLIENT_ID, 
    DESTINATION AS [Куда], 
    ARRIVAL AS [Откуда], 
    DATETIME AS [Дата]
FROM RankedOrders
WHERE OrderRank <= 6;

--8 Какой маршрут пользовался наибольшей популярностью для определенного типа автомобилей? Вернуть для всех типов.

WITH RoutePopularity AS (

    SELECT 
        CM.class AS CarClass, 
        CONCAT(O.DESTINATION, ' -> ', O.ARRIVAL) AS Route, 
        COUNT(O.ID) AS OrderCount
    FROM [ORDER] O
    JOIN DRIVER_CAR DC ON O.DRIVER_ID = DC.DRIVER_ID
    JOIN CarModels CM ON DC.CAR_ID = CM.carId
    GROUP BY CM.class, CONCAT(O.DESTINATION, ' -> ', O.ARRIVAL)
),
RankedRoutes AS (
    SELECT 
        CarClass, 
        Route, 
        OrderCount,
        RANK() OVER(PARTITION BY CarClass ORDER BY OrderCount DESC) as Rnk
    FROM RoutePopularity
)
SELECT 
    CarClass AS [Тип автомобиля], 
    Route AS [Самый популярный маршрут], 
    OrderCount AS [Количество поездок]
FROM RankedRoutes
WHERE Rnk = 1;


