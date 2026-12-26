create database Lab5DB;
GO
USE Lab5DB;
GO
CREATE TABLE Celebrities (
    Id INT PRIMARY KEY,           
    FullName NVARCHAR(255),
    Nationality NVARCHAR(100),
    ReqPhotoPath NVARCHAR(MAX)
);
GO