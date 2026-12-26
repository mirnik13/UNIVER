-- CREATE DATABASE fitness_club;
TRUNCATE TABLE Subscriptions cascade;
TRUNCATE TABLE User_Subscriptions cascade;
TRUNCATE TABLE Users cascade;
truncate table Hub_Users cascade;
truncate table Hub_orders cascade;
truncate table Hub_Trainings cascade;
truncate table Satellite_Order_Status  cascade;
truncate table Link_Order_Training cascade;
truncate table Link_Order_User cascade;
TRUNCATE TABLE Trainers cascade;
TRUNCATE TABLE Templates cascade;
TRUNCATE TABLE Trainings cascade;
TRUNCATE TABLE Orders cascade; 
TRUNCATE TABLE Centers cascade;

ALTER SEQUENCE Centers_CenterID_seq RESTART WITH 1;
ALTER SEQUENCE Users_UserID_seq RESTART WITH 1;
ALTER SEQUENCE Subscriptions_SubscriptionID_seq RESTART WITH 1;
ALTER SEQUENCE User_Subscriptions_UserSubscriptionID_seq RESTART WITH 1;
ALTER SEQUENCE Trainers_TrainerID_seq RESTART WITH 1;
ALTER SEQUENCE Templates_TemplateID_seq RESTART WITH 1;
ALTER SEQUENCE Trainings_TrainingID_seq RESTART WITH 1;
ALTER SEQUENCE Orders_OrdersID_seq RESTART WITH 1;


CREATE TABLESPACE Fit_tablespace LOCATION 'D:\\5_SEM_LABS\\cource_project\\project\\db_FitClub';

-- drop schema public;

-- CREATE SCHEMA public;
-- CREATE SCHEMA training;
-- CREATE SCHEMA admin;

CREATE TABLE IF NOT EXISTS Centers (
    CenterID SERIAL PRIMARY KEY,
   	CenterName VARCHAR(100) NOT NULL,
    Address VARCHAR(100) NOT NULL,
    Phone VARCHAR(15) NOT NULL,
	Email  VARCHAR(100) NOT NULL,
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)TABLESPACE Fit_tablespace;

CREATE TABLE IF NOT EXISTS Users (
    UserID SERIAL PRIMARY KEY,
    Username VARCHAR(50) UNIQUE NOT NULL,
    PasswordHash VARCHAR(255) NOT NULL,
    Role VARCHAR(20) CHECK (Role IN ('trainer', 'user')) NOT NULL,
    Email VARCHAR(100) UNIQUE,
    Phone VARCHAR(15) NOT NULL,
    FirstName VARCHAR(50) NOT NULL,
    LastName VARCHAR(50) NOT NULL,
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)TABLESPACE Fit_tablespace;

CREATE TABLE IF NOT EXISTS Subscriptions (
    SubscriptionID SERIAL PRIMARY KEY,
    Title VARCHAR(100) NOT NULL,
    Duration INT NOT NULL,
    Price DECIMAL(10, 2) NOT NULL,
	Status VARCHAR(20) DEFAULT 'active' CHECK (Status IN ('active', 'outdated')),
    Description TEXT,
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)TABLESPACE Fit_tablespace;

CREATE TABLE IF NOT EXISTS User_Subscriptions (
    UserSubscriptionID SERIAL PRIMARY KEY,
    UserID INT REFERENCES Users(UserID),
    SubscriptionID INT REFERENCES Subscriptions(SubscriptionID),
    StartDate DATE NOT NULL,
    EndDate DATE NOT NULL,
    Status VARCHAR(20) CHECK (Status IN ('active', 'expired')),
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)TABLESPACE Fit_tablespace;

CREATE TABLE IF NOT EXISTS Trainers (
    TrainerID SERIAL PRIMARY KEY,
    UserID INT REFERENCES public.Users(UserID),
    Specialization VARCHAR(100),
	Description TEXT,
    ExperienceYears INT,
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)TABLESPACE Fit_tablespace;


CREATE TABLE IF NOT EXISTS Templates(
	TemplateID SERIAL PRIMARY KEY,    
    Title VARCHAR(100) NOT NULL,
    Description TEXT NOT NULL,
    Duration INT NOT NULL,
    MaxParticipants INT NOT NULL,
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)TABLESPACE Fit_tablespace;

CREATE TABLE IF NOT EXISTS Trainings (
    TrainingID SERIAL PRIMARY KEY,
    TrainerID INT REFERENCES Trainers(TrainerID),
    TemplateID INT REFERENCES Templates(TemplateID), 
    CenterID INT REFERENCES Centers(CenterID),
	Status VARCHAR(20) CHECK (Status IN ('active', 'cancelled', 'closed')),
    RoomNumber VARCHAR(10) NOT NULL, 
    DateTime TIMESTAMP NOT NULL, 
    CurrentParticipants INT DEFAULT 0 CHECK (CurrentParticipants >= 0), -- Текущее количество участников
    Price DECIMAL(10, 2) NOT NULL,
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_room_datetime UNIQUE (CenterID, RoomNumber, DateTime) -- Уникальность зала и времени
) TABLESPACE Fit_tablespace;

CREATE TABLE IF NOT EXISTS Orders (
    OrdersID SERIAL PRIMARY KEY,
    UserID INT REFERENCES Users(UserID),
    WorkoutID INT REFERENCES Trainings(TrainingID),
    Status VARCHAR(20) CHECK (Status IN ('active', 'cancelled')),
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)TABLESPACE Fit_tablespace;

-- Хаб для заказов (Hub_Orders)
CREATE TABLE IF NOT EXISTS Hub_Orders (
    OrderID SERIAL PRIMARY KEY,                
    OrderKey VARCHAR(100) UNIQUE NOT NULL,     
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) TABLESPACE Fit_tablespace;

-- Хаб для пользователей (Hub_Users)
CREATE TABLE IF NOT EXISTS Hub_Users (
    UserID INT PRIMARY KEY,                   
    UserKey VARCHAR(100) UNIQUE NOT NULL,       
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) TABLESPACE Fit_tablespace;

-- Хаб для тренировок (Hub_Trainings)
CREATE TABLE IF NOT EXISTS Hub_Trainings (
    TrainingID INT PRIMARY KEY,                
    TrainingKey VARCHAR(100) UNIQUE NOT NULL,   
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) TABLESPACE Fit_tablespace;

-- Линк для связки заказа и пользователя (Link_Order_User)
CREATE TABLE IF NOT EXISTS Link_Order_User (
    OrderKey VARCHAR(100) NOT NULL,             
    UserKey VARCHAR(100) NOT NULL,              
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (OrderKey) REFERENCES Hub_Orders(OrderKey),
    FOREIGN KEY (UserKey) REFERENCES Hub_Users(UserKey)
) TABLESPACE Fit_tablespace;

-- Линк для связки заказа и тренировки (Link_Order_Training)
CREATE TABLE IF NOT EXISTS Link_Order_Training (
    OrderKey VARCHAR(100) NOT NULL,             
    TrainingKey VARCHAR(100) NOT NULL,          
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (OrderKey) REFERENCES Hub_Orders(OrderKey),
    FOREIGN KEY (TrainingKey) REFERENCES Hub_Trainings(TrainingKey)
) TABLESPACE Fit_tablespace;

-- Satellite для хранения статусов заказов (Satellite_Order_Status)
CREATE TABLE IF NOT EXISTS Satellite_Order_Status (
    OrderKey VARCHAR(100) NOT NULL,             
    Status VARCHAR(20) CHECK (Status IN ('active', 'cancelled')) NOT NULL,
    StartDate TIMESTAMP NOT NULL,              
    EndDate TIMESTAMP,                           
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (OrderKey) REFERENCES Hub_Orders(OrderKey)
) TABLESPACE Fit_tablespace;


-- DROP TABLE IF EXISTS public.Users CASCADE;
-- DROP TABLE IF EXISTS public.Subscriptions CASCADE;
-- DROP TABLE IF EXISTS public.User_Subscriptions CASCADE;
-- DROP TABLE IF EXISTS training.Trainers CASCADE;
-- DROP TABLE IF EXISTS training.Templates CASCADE;
-- DROP TABLE IF EXISTS training.Trainings CASCADE;
-- DROP TABLE IF EXISTS public.Orders CASCADE;
-- DROP TABLE IF EXISTS admin.Centers CASCADE;

-- DROP DATABASE fitness_club;
