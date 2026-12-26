--------- вывод инфы про тренировку -----------
CREATE OR REPLACE VIEW All_Trainings AS
SELECT 
    t.TrainingID,
    t.RoomNumber,
    t.DateTime,
    t.Status AS TrainingStatus,
    t.CurrentParticipants,
    t.Price,
    tr.TrainerID,
    tr.Specialization,
    tr.ExperienceYears,
    u.UserID AS TrainerUserID,
    u.Username AS TrainerUsername,
    u.FirstName AS TrainerFirstName,
    u.LastName AS TrainerLastName,
    u.Email AS TrainerEmail,
    u.Phone AS TrainerPhone,
    tm.TemplateID,
    tm.Title AS TemplateTitle,
    tm.Description AS TemplateDescription,
    tm.Duration AS TemplateDuration,
    tm.MaxParticipants AS TemplateMaxParticipants,
    c.CenterID,
    c.CenterName,
    c.Address
FROM 
    Trainings t
JOIN 
    Trainers tr ON t.TrainerID = tr.TrainerID
JOIN 
    Users u ON tr.UserID = u.UserID
JOIN 
    Templates tm ON t.TemplateID = tm.TemplateID
JOIN 
    Centers c ON t.CenterID = c.CenterID;


--------- Записанные клиенты на тренировки ---------
CREATE OR REPLACE VIEW Trainer_Client_Registrations AS
SELECT 
    o.OrdersID AS OrdersID,        -- Уникальный ID заказа
    u.UserID AS UserID,            -- ID пользователя
    u.FirstName AS FirstName,      -- Имя пользователя
    u.LastName AS LastName,        -- Фамилия пользователя
    u.Email AS Email,              -- Email пользователя
    u.Phone AS Phone,              -- Телефон пользователя
    tr.TrainingID AS TrainingID,
	tr.Status AS TrainingStatus,	-- ID тренировки
    tt.Title AS TrainingTitle,
	tt.MaxParticipants AS MaxParticipants,-- Название тренировки
    c.CenterName AS Center,        -- Название центра
    tr.RoomNumber AS RoomNumber,   -- Номер зала
    tr.DateTime AS TrainingDate,   -- Дата и время тренировки
	tr.CurrentParticipants AS CurrentParticipants,
    o.Status AS Status,            
    o.CreatedAt AS CreatedAt,      -- Дата создания записи
    o.UpdatedAt AS UpdatedAt       -- Дата обновления записи
FROM 
    Orders o
JOIN 
    Users u ON o.UserID = u.UserID
JOIN 
    Trainings tr ON o.WorkoutID = tr.TrainingID
JOIN 
    Templates tt ON tr.TemplateID = tt.TemplateID
JOIN 
    Centers c ON tr.CenterID = c.CenterID



-------------------- Активные записи пользователей -----------
CREATE OR REPLACE VIEW Active_User_Trainings AS
SELECT 
    o.OrdersID AS order_id,
    u.FirstName AS trainer_first_name,
    u.LastName AS trainer_last_name,
	u.Phone AS trainer_phone,
    tm.Title AS template_title,
    tr.DateTime AS training_datetime,
    tr.RoomNumber AS room_number,
    tr.Price AS price,
    o.Status AS status
FROM Orders o
INNER JOIN Trainings tr ON o.WorkoutID = tr.TrainingID
INNER JOIN Trainers trn ON tr.TrainerID = trn.TrainerID
INNER JOIN Users u ON  trn.UserID = u.UserID
INNER JOIN Templates tm ON tr.TemplateID = tm.TemplateID
WHERE o.Status = 'active'  
ORDER BY tr.DateTime;

-------------- Подписки у пользователей ------------
CREATE VIEW User_Active_Subscriptions AS
SELECT 
    u.UserID,
    u.FirstName,
    u.LastName,
    u.Username,
    u.Email,
    u.Phone,
    s.Title AS SubscriptionTitle,
    s.Duration AS SubscriptionDuration,
    s.Price AS SubscriptionPrice,
    us.StartDate,
    us.EndDate,
    us.Status AS SubscriptionStatus
FROM 
    Users u
JOIN 
   User_Subscriptions us ON u.UserID = us.UserID
JOIN 
    Subscriptions s ON us.SubscriptionID = s.SubscriptionID
WHERE 
    us.Status = 'active';

------------- Вывод всех тренеров -----------------

CREATE OR REPLACE VIEW Trainer_info AS
SELECT 
    u.UserID as OriginalUserId,
    u.Username as OriginalUsername,
    u.Email as OriginalEmail,
    u.Phone as OriginalPhone,
    u.FirstName as OriginalFirstName,
    u.LastName as OriginalLastName,
    t.TrainerID as TrainerIdentificator,
    t.Specialization as TrainerSpecialization,
    t.Description as TrainerDescription,
    t.ExperienceYears as TrainerExperienceYears,
    t.CreatedAt AS TrainerCreatedAt
FROM 
    Users u
JOIN 
    Trainers t ON u.UserID = t.UserID
WHERE 
    u.Role = 'trainer';
