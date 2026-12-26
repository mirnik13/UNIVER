CREATE TABLE Report (
    id INT IDENTITY(1,1) PRIMARY KEY,
    xml_data XML
);
go
ALTER PROCEDURE GenerateTransportXML
AS
BEGIN
    DECLARE @xmlResult XML;
    SET @xmlResult = (
        SELECT 
            GETDATE() AS [@GeneratedAt],--атрибут
            (SELECT 
                o.ID AS [@OrderID],
                ISNULL(c.NAME + ' ' + c.SURNAME, 'Unknown Client') AS [Client],
                ISNULL(d.NAME + ' ' + d.SURNAME, 'Unknown Driver') AS [Driver],
                o.DESTINATION AS [Route/From],
                o.ARRIVAL AS [Route/To],
                CAST(o.COST AS DECIMAL(10,2)) AS [Price]
             FROM [ORDER] o
             LEFT JOIN CLIENT c ON o.CLIENT_ID = c.ID
             LEFT JOIN DRIVER d ON o.DRIVER_ID = d.ID
             FOR XML PATH('Order'), TYPE),
            (SELECT CAST(SUM(COST) AS DECIMAL(10,2)) FROM [ORDER]) AS [TotalRevenue],
            (SELECT COUNT(*) FROM [ORDER]) AS [TotalOrdersCount]
        FOR XML PATH('TransportReport')
    );

    SELECT @xmlResult;
END;
SELECT ID, NAME FROM CLIENT;
SELECT ID, NAME FROM DRIVER;
SELECT DISTINCT CLIENT_ID, DRIVER_ID FROM [ORDER];
go
CREATE PROCEDURE InsertReportXML (@Data XML)
AS
BEGIN
    INSERT INTO Report (xml_data) VALUES (@Data);
END;


CREATE PRIMARY XML INDEX PIdx_Report_xml_data ON Report(xml_data);


CREATE XML INDEX IIdx_Report_xml_data_Path 
ON Report(xml_data)
USING XML INDEX PIdx_Report_xml_data FOR PATH;
go
CREATE PROCEDURE GetOrderDetailsFromXML (@OrderId INT)
AS
BEGIN
    SELECT 
        T.c.value('(Client)[1]', 'NVARCHAR(100)') AS ClientName,
        T.c.value('(Driver)[1]', 'NVARCHAR(100)') AS DriverName,
        T.c.value('(Price)[1]', 'FLOAT') AS Cost
    FROM Report
    CROSS APPLY xml_data.nodes('/TransportReport/Order[@OrderID = sql:variable("@OrderId")]') AS T(c);
END;
go

EXEC GenerateTransportXML;
INSERT INTO Report (xml_data)
EXEC GenerateTransportXML;
SELECT * FROM Report;
EXEC GetOrderDetailsFromXML @OrderId = 1; 

DECLARE @generatedXml XML;
DECLARE @tempTable TABLE (tempXml XML);
INSERT INTO @tempTable EXEC GenerateTransportXML;
SELECT TOP 1 @generatedXml = tempXml FROM @tempTable;
EXEC InsertReportXML @Data = @generatedXml;
SELECT * FROM Report;