USE TRANSPORTATION;


GO

CREATE OR ALTER FUNCTION dbo.GetOrdersByPeriod (@DateStart DATETIME, @DateEnd DATETIME)
RETURNS TABLE
AS
RETURN 
(
    SELECT 
        O.ID,
        C.NAME + ' ' + C.SURNAME AS ClientName,
        O.INFO,
        O.DATETIME,
        O.COST,
        O.DESTINATION
    FROM [ORDER] O
    JOIN CLIENT C ON O.CLIENT_ID = C.ID
    WHERE O.DATETIME BETWEEN @DateStart AND @DateEnd
);
GO

-- Проверка:
SELECT * FROM dbo.GetOrdersByPeriod('20230101', '20231231');
delete from CLIENT;
select * from client;