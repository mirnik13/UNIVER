Use gis_db;
--6
SELECT geom.STGeometryType() AS Geometry_Type 
FROM ne_50m_admin_0_countries;
--7
SELECT  geom.STSrid AS SRID 
FROM ne_50m_admin_0_countries;
--8
SELECT COLUMN_NAME, DATA_TYPE
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_NAME = 'ne_50m_admin_0_countries' AND DATA_TYPE != 'geometry';
--9
SELECT qgs_fid, NAME, geom.STAsText() AS WKT_Description 
FROM ne_50m_admin_0_countries;
--10.1
SELECT TOP 1 
    a.NAME AS Country1, 
    b.NAME AS Country2, 
    a.geom.STIntersection(b.geom).STAsText() AS Intersection_WKT
FROM ne_50m_admin_0_countries a, ne_50m_admin_0_countries b
WHERE a.qgs_fid != b.qgs_fid AND a.geom.STIntersects(b.geom) = 1;
--10.2
SELECT TOP 1 
    NAME,
    geom.STGeometryN(1).STExteriorRing().STPointN(1).STX AS Longitude, 
    geom.STGeometryN(1).STExteriorRing().STPointN(1).STY AS Latitude
FROM ne_50m_admin_0_countries;
--10.3
SELECT qgs_fid, NAME, geom.STArea() AS Area
FROM ne_50m_admin_0_countries;
--11
DECLARE @pt GEOMETRY = geometry::STGeomFromText('POINT(27.56 53.90)', 4326);
SELECT @pt.STAsText() AS MyPoint;

DECLARE @line GEOMETRY = geometry::STGeomFromText('LINESTRING(20 5, 5 20, 25 25)', 4326);
SELECT @line.STAsText() AS MyLine;

DECLARE @poly GEOMETRY = geometry::STGeomFromText('POLYGON((15 10, 55 55, 9 20, 15 10))', 4326);
SELECT @poly.STAsText() AS MyPolygon;
--12
DECLARE @my_point GEOMETRY = geometry::STGeomFromText('POINT(27.5667 53.9000)', 4326);

SELECT qgs_fid, NAME 
FROM ne_50m_admin_0_countries 
WHERE geom.STContains(@my_point) = 1;
--13


SELECT name AS Index_Name, type_desc 
FROM sys.indexes 
WHERE object_id = OBJECT_ID('ne_50m_admin_0_countries') AND type_desc = 'SPATIAL';
--14
go
CREATE PROCEDURE GetCountryByPoint 
    @lon FLOAT, 
    @lat FLOAT
AS
BEGIN
    DECLARE @pt GEOMETRY = geometry::Point(@lon, @lat, 4326);
    
    SELECT NAME 
    FROM ne_50m_admin_0_countries 
    WHERE geom.STContains(@pt) = 1;
END;
GO

EXEC GetCountryByPoint @lon = 29.511, @lat = -79.4745;