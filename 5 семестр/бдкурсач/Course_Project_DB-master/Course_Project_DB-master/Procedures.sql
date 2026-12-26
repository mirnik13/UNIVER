----- для хеширования паролей
CREATE EXTENSION IF NOT EXISTS pgcrypto;

---------- ВСТАВКА ПОЛЬЗОВАТЕЛЯ ------------
CREATE OR REPLACE PROCEDURE Add_user (
    p_Username VARCHAR,
    p_Password VARCHAR,
    p_Role VARCHAR,
    p_Email VARCHAR,
    p_Phone VARCHAR,
    p_FirstName VARCHAR,
    p_LastName VARCHAR
) AS $$
BEGIN 
    PERFORM validate_required_fields(p_Username, p_Password, p_Role, p_FirstName, p_LastName);
    PERFORM validate_name_fields(p_FirstName, p_LastName);
	PERFORM validate_password(p_Password);
    PERFORM validate_role(p_Role);
    PERFORM validate_email(p_Email);
    PERFORM validate_phone(p_Phone);
	PERFORM validate_Username(p_Username);
    PERFORM validate_unique_username(p_Username);
    PERFORM validate_unique_email(p_Email);
	PERFORM validate_unique_phone(p_Phone);

    INSERT INTO Users (Username, PasswordHash, Role, Email, Phone, FirstName, LastName)
    VALUES (
        p_Username,
        crypt(p_Password, gen_salt('bf')),
        p_Role,
        p_Email,
        p_Phone,
        p_FirstName,
        p_LastName
    );

EXCEPTION 
    WHEN OTHERS THEN
        RAISE EXCEPTION 'Произошла ошибка: %', SQLERRM;
END;
$$ LANGUAGE plpgsql;

-- CALL Add_user(
--     'Stes333',              -- p_Username
--     'Passwrd123',        -- p_Password
--     'user',                     -- p_Role (может быть 'admin', 'trainer' или 'user')
--     'att@example.com',         -- p_Email
--     '375334155539',              -- p_Phone (11 цифр)
--     'Stesha',                     -- p_FirstName
--     'Bychksdskaya'                    -- p_LastName
-- );

--select * from users;

----------------- ВСТАВКА ПОЛЬЗОВАТЕЛЯ С ХАБОМ --------------
CREATE OR REPLACE PROCEDURE Register_User_With_Hub (
    p_Username VARCHAR,
    p_Password VARCHAR,
    p_Role VARCHAR,
    p_Email VARCHAR,
    p_Phone VARCHAR,
    p_FirstName VARCHAR,
    p_LastName VARCHAR
) AS $$
DECLARE
    v_UserID INT;
    v_UserKey VARCHAR(100);
BEGIN 
    call Add_user(p_Username, p_Password, p_Role, p_Email, p_Phone, p_FirstName, p_LastName);

    SELECT UserID INTO v_UserID
    FROM Users
    WHERE Username = p_Username;

    v_UserKey := 'uuid-' || gen_random_uuid(); 

    INSERT INTO Hub_Users (UserID, UserKey)
    VALUES (v_UserID, v_UserKey);

    RAISE NOTICE 'Пользователь % успешно зарегистрирован и добавлен в хаб', p_Username;

EXCEPTION 
    WHEN OTHERS THEN
        RAISE EXCEPTION 'Ошибка при регистрации: %', SQLERRM;
END;
$$ LANGUAGE plpgsql;

-------------- УДАЛЕНИЕ ПОЛЬЗОВАТЕЛЯ -----------??? ДОБАВИТЬ УДАЛЕНИЕ ИЗ ХАБА СООТВЕТСТВУЮЩЕЙ ЗАПИСИ
CREATE OR REPLACE PROCEDURE Delete_user(user_id INT)
AS $$
DECLARE 
    user_exists INT;
BEGIN
    SELECT COUNT(*) INTO user_exists FROM Users WHERE UserID = user_id;

    IF user_exists = 0 THEN
        RAISE EXCEPTION 'Пользователь с ID % не найден', user_id;
    ELSE
        DELETE FROM User_Subscriptions WHERE UserID = user_id;

        DELETE FROM Orders WHERE UserID = user_id;

        DELETE FROM Trainers WHERE UserID = user_id;

        DELETE FROM Users WHERE UserID = user_id;

        RAISE NOTICE 'Пользователь с ID % успешно удален', user_id;
    END IF;
EXCEPTION 
    WHEN OTHERS THEN
        RAISE EXCEPTION 'Произошла ошибка: %', SQLERRM;
END;
$$ LANGUAGE plpgsql;


-- CALL Delete_user(5);
-- select * from Users;

----------- РЕДАКТИРОВАНИЕ ПОЛЬЗОВАТЕЛЯ -----------
CREATE OR REPLACE PROCEDURE Edit_user(
    p_UserID INT,
    p_Password VARCHAR DEFAULT NULL,
    p_Email VARCHAR DEFAULT NULL,
    p_Phone VARCHAR DEFAULT NULL,
    p_FirstName VARCHAR DEFAULT NULL,
    p_LastName VARCHAR DEFAULT NULL
)
AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM Users WHERE UserID = p_UserID) THEN
        RAISE EXCEPTION 'Пользователь с ID % не найден', p_UserID;
    END IF;

    IF p_Email IS NOT NULL THEN
        IF EXISTS (SELECT 1 FROM Users WHERE Email = p_Email AND UserID <> p_UserID) THEN
            RAISE EXCEPTION 'Email % уже занят другим пользователем', p_Email;
        END IF;
    END IF;

    IF p_Phone IS NOT NULL THEN
        IF EXISTS (SELECT 1 FROM Users WHERE Phone = p_Phone AND UserID <> p_UserID) THEN
            RAISE EXCEPTION 'Телефон % уже занят другим пользователем', p_Phone;
        END IF;
    END IF;

    IF p_Password IS NOT NULL THEN
        PERFORM validate_required_fields(NULL, p_Password, NULL, NULL, NULL);
        PERFORM validate_password(p_Password);
    END IF;

    IF p_FirstName IS NOT NULL OR p_LastName IS NOT NULL THEN
        PERFORM validate_name_fields(p_FirstName, p_LastName);
    END IF;

    IF p_Phone IS NOT NULL THEN
        PERFORM validate_phone(p_Phone);
    END IF;

    IF p_Email IS NOT NULL THEN
        PERFORM validate_email(p_Email);
    END IF;

    UPDATE Users
    SET 
        PasswordHash = COALESCE(crypt(p_Password, gen_salt('bf')), PasswordHash),  -- Хеширование нового пароля, если предоставлен
        Email = COALESCE(p_Email, Email),
        Phone = COALESCE(p_Phone, Phone),
        FirstName = COALESCE(p_FirstName, FirstName),
        LastName = COALESCE(p_LastName, LastName)
    WHERE UserID = p_UserID;

    RAISE NOTICE 'Данные пользователя с ID % успешно обновлены', p_UserID;

EXCEPTION 
    WHEN OTHERS THEN
        RAISE EXCEPTION 'Произошла ошибка: %', SQLERRM;
END;
$$ LANGUAGE plpgsql;

-- CALL Edit_user(
--     2,                            -- p_UserID (замените на фактический UserID)
--     'new12377',                  -- p_Password
--     'vik@example.com',         -- p_Email
--     '375297764343',              -- p_Phone (должен состоять из 12 цифр)
--     'Vik',                       -- p_FirstName
--     'Bichko'                     -- p_LastName
-- );

-- select * from users;

------------- СОЗДАНИЕ ТРЕНЕРА ---------------------
CREATE OR REPLACE PROCEDURE Add_trainer(
    p_Username VARCHAR,
    p_Password VARCHAR,
    p_Role VARCHAR,
    p_Email VARCHAR,
    p_Phone VARCHAR,
    p_FirstName VARCHAR,
    p_LastName VARCHAR,
    p_Specialization VARCHAR,
    p_Description TEXT,
    p_ExperienceYears INT
)
AS $$
DECLARE
    new_user_id INT;
    new_user_key VARCHAR(100); 
BEGIN
    PERFORM validate_required_fields(p_Username, p_Password, p_Role, p_FirstName, p_LastName);
    PERFORM validate_name_fields(p_FirstName, p_LastName);
    PERFORM validate_role(p_Role);
    PERFORM validate_password(p_Password);
    PERFORM validate_email(p_Email);
    PERFORM validate_phone(p_Phone);
	PERFORM validate_Username(p_Username);
    PERFORM validate_unique_username(p_Username);
    PERFORM validate_unique_email(p_Email);
    PERFORM validate_unique_phone(p_Phone);

    IF p_Specialization IS NULL OR p_Specialization = '' THEN
        RAISE EXCEPTION 'Специализация должна быть заполнена';
    END IF;

    IF p_ExperienceYears < 0 THEN
        RAISE EXCEPTION 'Количество лет опыта не может быть отрицательным';
    END IF;

    INSERT INTO Users (
        Username, 
        PasswordHash, 
        Role, 
        Email, 
        Phone, 
        FirstName, 
        LastName
    ) VALUES (
        p_Username,
        crypt(p_Password, gen_salt('bf')), 
        p_Role,
        p_Email,
        p_Phone,
        p_FirstName,
        p_LastName
    ) RETURNING UserID INTO new_user_id;

    new_user_key := 'user-' || gen_random_uuid(); 
	
    INSERT INTO Hub_Users (UserID, UserKey)
    VALUES (new_user_id, new_user_key);

    INSERT INTO Trainers (
        UserID, 
        Specialization, 
        Description, 
        ExperienceYears
    ) VALUES (
        new_user_id, 
        p_Specialization, 
        p_Description, 
        p_ExperienceYears
    );

    RAISE NOTICE 'Пользователь и тренер успешно добавлены';

EXCEPTION 
    WHEN OTHERS THEN
        RAISE EXCEPTION 'Произошла ошибка: %', SQLERRM;
END;
$$ LANGUAGE plpgsql;

-- CALL Add_trainer(
--     'Trainer2',            -- p_Username
--     'securePassword123',         -- p_Password
--     'trainer',                   -- p_Role
--     't2@example.com',       -- p_Email
--     '375296264039',              -- p_Phone (должен состоять из 12 цифр)
--     'Иван',                      -- p_FirstName
--     'Иванов',                    -- p_LastName
--     'Фитнес-тренер',            -- p_Specialization
--     'Опыт работы более 4 лет',  -- p_Description
--     4                            -- p_ExperienceYears
-- );

-- select * from Trainers;
-- SELECT * FROM trainer_info;

---------- РЕДАКТИРОВАНИЕ ТРЕНЕРА ---------------
CREATE OR REPLACE PROCEDURE Edit_trainer(
    p_TrainerID INT,
    p_Password VARCHAR DEFAULT NULL,
    p_Email VARCHAR DEFAULT NULL,
    p_Phone VARCHAR DEFAULT NULL,
    p_FirstName VARCHAR DEFAULT NULL,
    p_LastName VARCHAR DEFAULT NULL,
    p_Description TEXT DEFAULT NULL,
    p_ExperienceYears INT DEFAULT NULL,
    p_Specialization VARCHAR DEFAULT NULL
)
AS $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM Trainers 
        WHERE TrainerID = p_TrainerID
    ) THEN
        RAISE EXCEPTION 'Тренер с ID % не найден', p_TrainerID;
    END IF;

    IF p_Email IS NOT NULL THEN
        IF EXISTS (SELECT 1 FROM Users WHERE Email = p_Email AND UserID <> (SELECT UserID FROM Trainers WHERE TrainerID = p_TrainerID)) THEN
            RAISE EXCEPTION 'Email % уже занят другим пользователем', p_Email;
        END IF;
    END IF;

    IF p_Phone IS NOT NULL THEN
        IF EXISTS (SELECT 1 FROM Users WHERE Phone = p_Phone AND UserID <> (SELECT UserID FROM Trainers WHERE TrainerID = p_TrainerID)) THEN
            RAISE EXCEPTION 'Телефон % уже занят другим пользователем', p_Phone;
        END IF;
    END IF;

    IF p_Password IS NOT NULL THEN
        PERFORM validate_required_fields(NULL, p_Password, NULL, NULL, NULL);
        PERFORM validate_password(p_Password);
    END IF;

    IF p_FirstName IS NOT NULL OR p_LastName IS NOT NULL THEN
        PERFORM validate_name_fields(p_FirstName, p_LastName);
    END IF;

    IF p_Phone IS NOT NULL THEN
        PERFORM validate_phone(p_Phone);
    END IF;

    IF p_Email IS NOT NULL THEN
        PERFORM validate_email(p_Email);
    END IF;

    IF p_ExperienceYears IS NOT NULL AND p_ExperienceYears < 0 THEN
        RAISE EXCEPTION 'Количество лет опыта не может быть отрицательным';
    END IF;

    UPDATE Users
    SET 
        PasswordHash = COALESCE(crypt(p_Password, gen_salt('bf')), PasswordHash),
        Email = COALESCE(p_Email, Email),
        Phone = COALESCE(p_Phone, Phone),
        FirstName = COALESCE(p_FirstName, FirstName),
        LastName = COALESCE(p_LastName, LastName)
    WHERE UserID = (SELECT UserID FROM Trainers WHERE TrainerID = p_TrainerID);

    UPDATE Trainers
    SET 
        Description = COALESCE(p_Description, Description),
        ExperienceYears = COALESCE(p_ExperienceYears, ExperienceYears),
        Specialization = COALESCE(p_Specialization, Specialization)
    WHERE TrainerID = p_TrainerID;

    RAISE NOTICE 'Данные тренера с ID % успешно обновлены', p_TrainerID;

EXCEPTION
    WHEN OTHERS THEN
        RAISE EXCEPTION 'Произошла ошибка: %', SQLERRM;
END;
$$ LANGUAGE plpgsql;

-- CALL Edit_trainer(
--     1,                            -- ID тренера
--     'NewSefffffff',      -- Новый пароль
--     'newemail@example.com',       -- Новый email
--     '375296264039',               -- Новый телефон
--     'fff',                       -- Новое имя
--     'Иванов',                     -- Новая фамилия
--     'Опытный тренер по фитнесу',  -- Новое описание
--     10,                           -- Обновление опыта работы (в годах)
--     'Фитнес'                      -- Новая специализация
-- );

-- select * from users;
-- select * from Trainers;

----------- ВСТАВКА ФИТНЕС ЦЕНТРА ------------
CREATE OR REPLACE PROCEDURE Add_Center(
    p_CenterName VARCHAR,
    p_Address VARCHAR,
    p_Phone VARCHAR,
    p_Email VARCHAR
)
AS $$
BEGIN
    IF p_CenterName IS NULL OR TRIM(p_CenterName) = '' THEN
        RAISE EXCEPTION 'Имя фитнес-центра должно быть заполнено';
    END IF;

    IF p_Address IS NULL OR TRIM(p_Address) = '' THEN
        RAISE EXCEPTION 'Адрес фитнес-центра должен быть заполнен';
    END IF;

    IF p_Phone IS NULL OR p_Phone = '' THEN
        RAISE EXCEPTION 'Телефон фитнес-центра должен быть заполнен';
    END IF;

    IF p_Email IS NULL OR p_Email = '' THEN
        RAISE EXCEPTION 'Email фитнес-центра должен быть заполнен';
    END IF;

	IF EXISTS (SELECT 1 FROM Centers WHERE CenterName = p_CenterName) THEN
        RAISE EXCEPTION 'Фитнес-центр с именем "%" уже существует', p_CenterName;
    END IF;

	IF EXISTS (SELECT 1 FROM Centers WHERE Address = p_Address) THEN
        RAISE EXCEPTION 'Фитнес-центр с адресом "%" уже существует', p_Address;
    END IF;

    IF EXISTS (SELECT 1 FROM Centers WHERE Email = p_Email) THEN
        RAISE EXCEPTION 'Фитнес-центр с email "%" уже существует', p_Email;
    END IF;
	
	PERFORM validate_email(p_Email);
    PERFORM validate_phone(p_Phone);

    INSERT INTO Centers (CenterName, Address, Phone, Email)
    VALUES (p_CenterName, p_Address, p_Phone, p_Email);

    RAISE NOTICE 'Фитнес-центр "%", адрес "%", телефон "%", email "%" успешно добавлен', 
        p_CenterName, p_Address, p_Phone, p_Email;

EXCEPTION 
    WHEN OTHERS THEN
        RAISE EXCEPTION 'Произошла ошибка: %', SQLERRM;
END;
$$ LANGUAGE plpgsql;

-- CALL Add_Center(
--     'FitLinfed',                     -- Имя фитнес-центра
--     'Минск, ул Беларусская 11',              -- Адрес
--     '375296164039',                -- Телефон
--     'infosldife@fitlife.com'             -- Email
-- );

-- select * from centers;

------------------- РЕДАКТИРОВАНИЕ ЦЕНТРА -----------
CREATE OR REPLACE PROCEDURE Edit_Center_Contact(
    p_CenterId INT,       
    p_Phone VARCHAR,      
    p_Email VARCHAR      
)
AS $$
BEGIN

    IF NOT EXISTS (SELECT 1 FROM Centers WHERE CenterId = p_CenterId) THEN
        RAISE EXCEPTION 'Фитнес-центр с ID % не найден', p_CenterId;
    END IF;

    IF p_Phone IS NULL OR p_Phone = '' THEN
        RAISE EXCEPTION 'Телефон фитнес-центра должен быть заполнен';
    END IF;

    IF p_Email IS NULL OR p_Email = '' THEN
        RAISE EXCEPTION 'Email фитнес-центра должен быть заполнен';
    END IF;

    IF EXISTS (
        SELECT 1 
        FROM Centers 
        WHERE Email = p_Email 
          AND CenterId != p_CenterId
    ) THEN
        RAISE EXCEPTION 'Фитнес-центр с email "%" уже существует', p_Email;
    END IF;

    PERFORM validate_email(p_Email);
    PERFORM validate_phone(p_Phone);

    UPDATE Centers
    SET Phone = p_Phone,
        Email = p_Email
    WHERE CenterId = p_CenterId;

    RAISE NOTICE 'Контактные данные фитнес-центра с ID % успешно обновлены: Телефон "%", Email "%"', 
        p_CenterId, p_Phone, p_Email;

EXCEPTION
    WHEN OTHERS THEN
        RAISE EXCEPTION 'Произошла ошибка: %', SQLERRM;
END;
$$ LANGUAGE plpgsql;

-- SELECT * FROM centers;
-- CALL Edit_Center_Contact(
--     2,                      -- ID фитнес-центра
--     '375291234567',         -- Новый телефон
--     'newekkmail@fitlife.com'  -- Новый email
-- );

--------------- УДАЛЕНИЕ ЦЕНТРА -------------
CREATE OR REPLACE PROCEDURE Remove_Center(
    p_CenterID INT
)
AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM Centers WHERE CenterID = p_CenterID) THEN
        RAISE EXCEPTION 'Фитнес-центр с ID % не найден', p_CenterID;
    END IF;

    DELETE FROM Orders
    WHERE WorkoutID IN (SELECT TrainingID FROM Trainings WHERE CenterID = p_CenterID);

    DELETE FROM Trainings WHERE CenterID = p_CenterID;

    DELETE FROM Centers WHERE CenterID = p_CenterID;

    RAISE NOTICE 'Фитнес-центр с ID % и все связанные тренировки успешно удалены', p_CenterID;

EXCEPTION 
    WHEN OTHERS THEN
        RAISE EXCEPTION 'Произошла ошибка: %', SQLERRM;
END;
$$ LANGUAGE plpgsql;

--------------- ВСТАВКА ШАБЛОНА ТРЕНИРОВКИ -------------
CREATE OR REPLACE PROCEDURE Add_Template(
    p_Title VARCHAR,
    p_Description TEXT,
    p_Duration INT,
    p_MaxParticipants INT
)
AS $$
BEGIN
    IF p_Title IS NULL OR TRIM(p_Title) = '' THEN
        RAISE EXCEPTION 'Название шаблона должно быть заполнено';
    END IF;

    IF p_Description IS NULL OR TRIM(p_Description) = '' THEN
        RAISE EXCEPTION 'Описание шаблона должно быть заполнено';
    END IF;

    IF p_Duration IS NULL OR p_Duration <= 0 THEN
        RAISE EXCEPTION 'Длительность должна быть положительным целым числом';
    END IF;

    IF p_MaxParticipants IS NULL OR p_MaxParticipants <= 0 THEN
        RAISE EXCEPTION 'Максимальное количество участников должно быть положительным целым числом';
    END IF;

    INSERT INTO Templates (Title, Description, Duration, MaxParticipants)
    VALUES (p_Title, p_Description, p_Duration, p_MaxParticipants);

    RAISE NOTICE 'Шаблон тренировки "%", длительность "%", максимальное количество участников "%" успешно добавлен', 
        p_Title, p_Duration, p_MaxParticipants;

EXCEPTION 
    WHEN OTHERS THEN
        RAISE EXCEPTION 'Произошла ошибка: %', SQLERRM;
END;
$$ LANGUAGE plpgsql;

-- CALL Add_Template(
--     'Фит',          -- Название шаблона
--     'Тренировка', -- Описание
--     60,                             -- Длительность в минутах
--     10                              -- Максимальное количество участников
-- );

------------- ВСТАВКА ТРЕНИРОВКИ ----------------
CREATE OR REPLACE PROCEDURE Add_Training(
    p_TrainerID INT,
    p_TemplateID INT,
    p_CenterID INT,
    p_RoomNumber VARCHAR(10),
    p_DateTime TEXT,
    p_Price DECIMAL(10, 2)
)
LANGUAGE plpgsql AS $$
DECLARE
    v_DateTime TIMESTAMP;
    v_CurrentTime TIMESTAMP := NOW() + INTERVAL '1 hour';
    v_MaxFutureTime TIMESTAMP := NOW() + INTERVAL '6 months';
    v_TrainingID INT;
    v_TrainingKey VARCHAR(100); 
BEGIN
    IF p_TrainerID IS NULL THEN
        RAISE EXCEPTION 'ID тренера должен быть указан';
    END IF;

    IF p_TemplateID IS NULL THEN
        RAISE EXCEPTION 'ID шаблона должен быть указан';
    END IF;

    IF p_CenterID IS NULL THEN
        RAISE EXCEPTION 'ID центра должен быть указан';
    END IF;

    IF p_RoomNumber IS NULL OR TRIM(p_RoomNumber) = '' THEN
        RAISE EXCEPTION 'Номер зала должен быть указан';
    END IF;

    IF p_Price IS NULL OR p_Price < 0 THEN
        RAISE EXCEPTION 'Цена должна быть положительным числом';
    END IF;

    BEGIN
        v_DateTime := p_DateTime::TIMESTAMP;
    EXCEPTION WHEN OTHERS THEN
        RAISE EXCEPTION 'Некорректный формат даты-времени: %. Ожидается формат YYYY-MM-DD HH:MI:SS', p_DateTime;
    END;

    IF v_DateTime < v_CurrentTime THEN
        RAISE EXCEPTION 'Тренировка не может быть назначена на время раньше, чем текущая дата и время + 1 час';
    END IF;

    IF v_DateTime > v_MaxFutureTime THEN
        RAISE EXCEPTION 'Тренировка не может быть назначена на дату позже, чем через 6 месяцев от текущего времени';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM Trainers WHERE TrainerID = p_TrainerID LIMIT 1) THEN
        RAISE EXCEPTION 'Тренер с ID % не найден', p_TrainerID;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM Templates WHERE TemplateID = p_TemplateID LIMIT 1) THEN
        RAISE EXCEPTION 'Шаблон с ID % не найден', p_TemplateID;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM Centers WHERE CenterID = p_CenterID LIMIT 1) THEN
        RAISE EXCEPTION 'Центр с ID % не найден', p_CenterID;
    END IF;

    PERFORM Check_Trainer_Training(p_TrainerID, p_TemplateID, v_DateTime, p_CenterID, p_RoomNumber);

    INSERT INTO Trainings (
        TrainerID, TemplateID, CenterID, RoomNumber, DateTime, Price, Status
    )
    VALUES (
        p_TrainerID, p_TemplateID, p_CenterID, p_RoomNumber, v_DateTime, p_Price, 'active'
    )
    RETURNING TrainingID INTO v_TrainingID;  

    v_TrainingKey := 'training-' || gen_random_uuid(); 

    INSERT INTO Hub_Trainings (TrainingID, TrainingKey)
    VALUES (v_TrainingID, v_TrainingKey);

    RAISE NOTICE 'Тренировка успешно добавлена: ТренерID = %, ШаблонID = %, ЦентрID = %, Зал = %, Дата = %, Цена = %',
        p_TrainerID, p_TemplateID, p_CenterID, p_RoomNumber, v_DateTime, p_Price;

EXCEPTION
    WHEN OTHERS THEN
        RAISE EXCEPTION 'Произошла ошибка: %', SQLERRM;
END;
$$;

-- CALL Add_Training(
--     1,                                  -- TrainerID
--     6,                                  -- TemplateID
--    	2,                                  -- CenterID
-- 	'1',
--     '2024-12-15 18:30:00',             -- DateTime
--     10.00                               -- Price
-- );

-- SELECT * FROM Training_Details;

-- select * from templates;

---------------- ДЛЯ ОТМЕНЫ ТРЕНИРОВКИ ТРЕНЕРОМ ----------
CREATE OR REPLACE PROCEDURE Cancel_Training(
    p_TrainingID INT,
    p_TrainerID INT 
)
LANGUAGE plpgsql AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM Trainings WHERE TrainingID = p_TrainingID) THEN
        RAISE EXCEPTION 'Тренировка с ID % не найдена', p_TrainingID;
    END IF;

    IF NOT EXISTS (
        SELECT 1 
        FROM Trainings 
        WHERE TrainingID = p_TrainingID AND TrainerID = p_TrainerID
    ) THEN
        RAISE EXCEPTION 'Тренер с ID % не имеет права отменять тренировку с ID %', p_TrainerID, p_TrainingID;
    END IF;

    IF NOT EXISTS (
        SELECT 1 
        FROM Trainings 
        WHERE TrainingID = p_TrainingID AND Status IN ('active', 'closed')
    ) THEN
        RAISE EXCEPTION 'Тренировка с ID % не может быть отменена. Она либо уже отменена, либо её статус не "active"/"closed"', p_TrainingID;
    END IF;

    UPDATE Trainings
    SET Status = 'cancelled', CreatedAt = CURRENT_TIMESTAMP
    WHERE TrainingID = p_TrainingID;

    RAISE NOTICE 'Тренировка с ID % успешно отменена тренером с ID %', p_TrainingID, p_TrainerID;

EXCEPTION
    WHEN OTHERS THEN
        RAISE EXCEPTION 'Произошла ошибка: %', SQLERRM;
END;
$$;

--CALL Cancel_Training(1,4);

------------ ДЛЯ ЗАКРЫТИЯ ТРЕНИРОВКИ --------------
CREATE OR REPLACE PROCEDURE Close_Training(
    p_TrainingID INT,
    p_TrainerID INT 
)
LANGUAGE plpgsql AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM Trainings WHERE TrainingID = p_TrainingID) THEN
        RAISE EXCEPTION 'Тренировка с ID % не найдена', p_TrainingID;
    END IF;

    IF NOT EXISTS (
        SELECT 1 
        FROM Trainings 
        WHERE TrainingID = p_TrainingID AND TrainerID = p_TrainerID
    ) THEN
        RAISE EXCEPTION 'Тренер с ID % не имеет права закрывать тренировку с ID %', p_TrainerID, p_TrainingID;
    END IF;

    IF NOT EXISTS (
        SELECT 1 
        FROM Trainings 
        WHERE TrainingID = p_TrainingID AND Status = 'active'
    ) THEN
        RAISE EXCEPTION 'Тренировка с ID % либо неактивна, либо уже отменена/закрыта', p_TrainingID;
    END IF;

    UPDATE Trainings
    SET Status = 'closed', CreatedAt = CURRENT_TIMESTAMP
    WHERE TrainingID = p_TrainingID;

    RAISE NOTICE 'Тренировка с ID % успешно закрыта тренером с ID %', p_TrainingID, p_TrainerID;

EXCEPTION
    WHEN OTHERS THEN
        RAISE EXCEPTION 'Произошла ошибка: %', SQLERRM;
END;
$$;

-- -- call Cancel_Training(2 , 1);
-- -- call Close_Training(1, 1);
-- -- select * from Training_Details;

-- SELECT * FROM TRAININGS;

CREATE OR REPLACE PROCEDURE Edit_Training_Room(
    p_TrainingID INT,
    p_TrainerID INT, 
    p_NewRoomNumber VARCHAR(10)
)
LANGUAGE plpgsql AS $$
BEGIN
    -- Проверка на существование тренировки
    IF NOT EXISTS (SELECT 1 FROM Trainings WHERE TrainingID = p_TrainingID) THEN
        RAISE EXCEPTION 'Тренировка с ID % не найдена', p_TrainingID;
    END IF;

    -- Проверка на право тренера редактировать тренировку
    IF NOT EXISTS (
        SELECT 1 
        FROM Trainings 
        WHERE TrainingID = p_TrainingID AND TrainerID = p_TrainerID
    ) THEN
        RAISE EXCEPTION 'Тренер с ID % не имеет права редактировать тренировку с ID %', p_TrainerID, p_TrainingID;
    END IF;

    -- Проверка, что тренировка активна
    IF NOT EXISTS (
        SELECT 1
        FROM Trainings
        WHERE TrainingID = p_TrainingID AND Status = 'active'
    ) THEN
        RAISE EXCEPTION 'Тренировка с ID % неактивна и не может быть изменена', p_TrainingID;
    END IF;

    -- Проверка на пустую строку в номере зала
    IF p_NewRoomNumber IS NULL OR TRIM(p_NewRoomNumber) = '' THEN
        RAISE EXCEPTION 'Номер зала не может быть пустым или состоять только из пробелов';
    END IF;

    -- Обновление номера зала
    UPDATE Trainings
    SET RoomNumber = TRIM(p_NewRoomNumber), CreatedAt = CURRENT_TIMESTAMP
    WHERE TrainingID = p_TrainingID;

    RAISE NOTICE 'Номер зала для тренировки с ID % успешно изменен на % тренером с ID %', 
                 p_TrainingID, p_NewRoomNumber, p_TrainerID;

EXCEPTION
    WHEN OTHERS THEN
        RAISE EXCEPTION 'Произошла ошибка: %', SQLERRM;
END;
$$;


--call Edit_Training_Room(1,1,'d');

------------- УДАЛЕНИЕ ТРЕНИРОВКИ ------??? ДОБАВИТЬ В ХАБЕ УДАЛЕНИЕ----------
CREATE OR REPLACE PROCEDURE Remove_Training(
    p_TrainingID INT,
    p_TrainerID INT 
)
LANGUAGE plpgsql AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM Trainings WHERE TrainingID = p_TrainingID) THEN
        RAISE EXCEPTION 'Тренировка с ID % не найдена', p_TrainingID;
    END IF;

    IF NOT EXISTS (
        SELECT 1 
        FROM Trainings 
        WHERE TrainingID = p_TrainingID AND TrainerID = p_TrainerID
    ) THEN
        RAISE EXCEPTION 'Тренер с ID % не имеет права удалять тренировку с ID %', p_TrainerID, p_TrainingID;
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM Trainings
        WHERE TrainingID = p_TrainingID
          AND (Status IN ('cancelled') OR (Status = 'closed' AND DateTime < CURRENT_TIMESTAMP))
    ) THEN
        RAISE EXCEPTION 'Тренировка с ID % не может быть удалена. Она либо не закрыта/отменена, либо время ещё не прошло.', p_TrainingID;
    END IF;

    DELETE FROM Trainings WHERE TrainingID = p_TrainingID;

    RAISE NOTICE 'Тренировка с ID % успешно удалена тренером с ID %', p_TrainingID, p_TrainerID;

EXCEPTION 
    WHEN OTHERS THEN
        RAISE EXCEPTION 'Произошла ошибка: %', SQLERRM;
END;
$$;

--call Remove_Training(4, 2);

------------ ВСТАВКА АБОНЕМЕНТА -------------
CREATE OR REPLACE PROCEDURE Add_Subscription(
    p_Title VARCHAR,
    p_Duration INT,
    p_Price DECIMAL(10, 2),
    p_Description TEXT
)
AS $$
BEGIN
    IF p_Title IS NULL OR TRIM(p_Title) = '' THEN
        RAISE EXCEPTION 'Название абонемента должно быть заполнено';
    END IF;

    IF p_Duration <= 0 THEN
        RAISE EXCEPTION 'Продолжительность абонемента должна быть положительной';
    END IF;

    IF p_Price <= 0 THEN
        RAISE EXCEPTION 'Цена абонемента должна быть положительной';
    END IF;

    IF EXISTS (SELECT 1 FROM Subscriptions WHERE Title = p_Title) THEN
        RAISE EXCEPTION 'Абонемент с названием "%" уже существует', p_Title;
    END IF;

    INSERT INTO Subscriptions (Title, Duration, Price, Description)
    VALUES (p_Title, p_Duration, p_Price, p_Description);

    RAISE NOTICE 'Абонемент "%", продолжительность "%", цена "%", описание "%" успешно добавлен',
        p_Title, p_Duration, p_Price, p_Description;

EXCEPTION 
    WHEN OTHERS THEN
        RAISE EXCEPTION 'Произошла ошибка: %', SQLERRM;
END;
$$ LANGUAGE plpgsql;

-- CALL Add_Subscription(
-- 'Абонемент на два дня', 
-- 2, 
-- 110.00, 
-- 'Описание абонемента на 2 дня');

-- select * from Subscriptions;

-------------- ИЗМЕНИТЬ СТАТУС АБОНЕМЕНТА ДЛЯ ТОГО ЧТО БЫ ЕГО ПОТОМ МОЖНО БЫЛО УДАЛИТЬ ------------
CREATE OR REPLACE PROCEDURE Mark_Subscription_Outdated(
    p_SubscriptionID INT
)
LANGUAGE plpgsql AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM Subscriptions WHERE SubscriptionID = p_SubscriptionID AND Status = 'active') THEN
        RAISE EXCEPTION 'Абонемент с ID % либо не существует, либо уже имеет статус "outdated"', p_SubscriptionID;
    END IF;

    UPDATE Subscriptions
    SET Status = 'outdated', CreatedAt = CURRENT_TIMESTAMP
    WHERE SubscriptionID = p_SubscriptionID;

    RAISE NOTICE 'Статус абонемента с ID % изменен на "outdated"', p_SubscriptionID;

EXCEPTION
    WHEN OTHERS THEN
        RAISE EXCEPTION 'Произошла ошибка: %', SQLERRM;
END;
$$;

--call Mark_Subscription_Outdated(3);

------------ удаление абонемента только когда статус изменен и нет больше пользователей -----------------
CREATE OR REPLACE PROCEDURE Delete_Subscription(
    p_SubscriptionID INT
)
LANGUAGE plpgsql AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM Subscriptions WHERE SubscriptionID = p_SubscriptionID AND Status = 'outdated') THEN
        RAISE EXCEPTION 'Абонемент с ID % либо не существует, либо его статус не "outdated"', p_SubscriptionID;
    END IF;

    IF EXISTS (
        SELECT 1 
        FROM User_Subscriptions 
        WHERE SubscriptionID = p_SubscriptionID AND Status != 'expired'
    ) THEN
        RAISE EXCEPTION 'Невозможно удалить абонемент с ID %: существуют пользователи с активным статусом', p_SubscriptionID;
    END IF;

    DELETE FROM User_Subscriptions
    WHERE SubscriptionID = p_SubscriptionID;

    DELETE FROM Subscriptions
    WHERE SubscriptionID = p_SubscriptionID;

    RAISE NOTICE 'Абонемент с ID % и связанные записи успешно удалены', p_SubscriptionID;

EXCEPTION
    WHEN OTHERS THEN
        RAISE EXCEPTION 'Произошла ошибка: %', SQLERRM;
END;
$$;

--call Delete_Subscription(3);

----------- ПРЕОБРЕТЕНИЕ АБОНЕМЕНТОВ ------------
CREATE OR REPLACE PROCEDURE Order_Subscription(
    p_UserID INT,
    p_SubscriptionID INT
)
LANGUAGE plpgsql AS $$
DECLARE
    v_CurrentDate DATE := CURRENT_DATE;
    v_ActiveSubscription RECORD;
    v_Subscription RECORD;
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM Users WHERE UserID = p_UserID
    ) THEN
        RAISE EXCEPTION 'Пользователь с ID % не найден', p_UserID;
    END IF;

    SELECT * INTO v_Subscription
    FROM Subscriptions
    WHERE SubscriptionID = p_SubscriptionID AND Status = 'active';

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Абонемент с ID % не найден или не активен', p_SubscriptionID;
    END IF;

    SELECT * INTO v_ActiveSubscription
    FROM User_Subscriptions
    WHERE UserID = p_UserID AND Status = 'active'
    ORDER BY EndDate DESC
    LIMIT 1;

    IF FOUND THEN
        IF v_ActiveSubscription.EndDate >= v_CurrentDate THEN
            RAISE EXCEPTION 'У пользователя с ID % уже есть активный абонемент до %',
                            p_UserID, v_ActiveSubscription.EndDate;
        END IF;
    END IF;

    INSERT INTO User_Subscriptions (
        UserID, SubscriptionID, StartDate, EndDate, Status
    )
    VALUES (
        p_UserID,
        p_SubscriptionID,
        v_CurrentDate,
        v_CurrentDate + INTERVAL '1 day' * v_Subscription.Duration,
        'active'
    );

    RAISE NOTICE 'Абонемент с ID % успешно приобретён пользователем с ID %', p_SubscriptionID, p_UserID;
EXCEPTION
    WHEN OTHERS THEN
        RAISE EXCEPTION 'Произошла ошибка: %', SQLERRM;
END;
$$;

-- select * from Subscriptions;
-- select * from User_Subscriptions;
-- CALL Order_Subscription(2, 3);

--------------- РЕГИСТРАЦИЯ НА ТРЕНИРОВКУ ---------------
CREATE OR REPLACE PROCEDURE Register_User_For_Training(
    p_UserID INT,
    p_TrainingID INT
)
LANGUAGE plpgsql AS $$
DECLARE
    v_TrainingStatus VARCHAR(20);
    v_TrainingDate TIMESTAMP;
    v_OrderKey VARCHAR(100); 
    v_UserKey VARCHAR(100); 
    v_TrainingKey VARCHAR(100); 
    v_OrdersID INT;
BEGIN
    -- Проверка существования пользователя
    IF NOT EXISTS (SELECT 1 FROM Users WHERE UserID = p_UserID) THEN
        RAISE EXCEPTION 'Пользователь с ID % не найден', p_UserID;
    END IF;

	-- Проверка существующей записи
    SELECT o.OrdersID INTO v_OrdersID
    FROM Orders o
    JOIN Hub_Orders ho ON ho.OrderID = o.OrdersID
    JOIN Link_Order_Training lt ON ho.OrderKey = lt.OrderKey
    WHERE o.UserID = p_UserID
      AND lt.TrainingKey = v_TrainingKey
      AND o.Status = 'active'
    LIMIT 1;

    IF v_OrdersID IS NOT NULL THEN
        RAISE EXCEPTION 'Пользователь % уже записан на тренировку %', p_UserID, p_TrainingID;
    END IF;
	
    -- Проверка возможности записи на тренировку
    IF NOT Can_User_Register(p_UserID, p_TrainingID) THEN
        RAISE EXCEPTION 'Пользователь с ID % не может записаться на тренировку с ID % из-за пересечения времени или превышения лимита участников', p_UserID, p_TrainingID;
    END IF;

    -- Получение статуса и времени тренировки
    SELECT Status, DateTime INTO v_TrainingStatus, v_TrainingDate
    FROM Trainings
    WHERE TrainingID = p_TrainingID;

    IF v_TrainingStatus IS NULL THEN
        RAISE EXCEPTION 'Тренировка с ID % не найдена', p_TrainingID;
    END IF;

    IF v_TrainingStatus != 'active' THEN
        RAISE EXCEPTION 'Запись невозможна: тренировка с ID % не активна', p_TrainingID;
    END IF;

    IF v_TrainingDate <= CURRENT_TIMESTAMP THEN
        RAISE EXCEPTION 'Запись невозможна: тренировка с ID % уже началась или завершилась', p_TrainingID;
    END IF;

    -- Получение ключей пользователя и тренировки
    SELECT UserKey INTO v_UserKey FROM Hub_Users WHERE UserID = p_UserID;
    SELECT TrainingKey INTO v_TrainingKey FROM Hub_Trainings WHERE TrainingID = p_TrainingID;

    -- Проверка отмененных записей
    SELECT o.OrdersID INTO v_OrdersID
    FROM Orders o
    JOIN Hub_Orders ho ON ho.OrderID = o.OrdersID
    JOIN Link_Order_Training lt ON ho.OrderKey = lt.OrderKey
    WHERE o.UserID = p_UserID
      AND lt.TrainingKey = v_TrainingKey
      AND o.Status = 'cancelled'
    LIMIT 1;

    IF v_OrdersID IS NOT NULL THEN
        -- Обновление статуса на 'active'
        UPDATE Orders
        SET Status = 'active', UpdatedAt = CURRENT_TIMESTAMP
        WHERE OrdersID = v_OrdersID;

        -- Обновляем количество участников
        UPDATE Trainings
        SET CurrentParticipants = CurrentParticipants + 1
        WHERE TrainingID = p_TrainingID;

        -- Вставляем новую запись о статусе
        INSERT INTO Satellite_Order_Status (OrderKey, Status, StartDate)
        SELECT ho.OrderKey, 'active', CURRENT_TIMESTAMP
        FROM Hub_Orders ho
        WHERE ho.OrderID = v_OrdersID;

        RAISE NOTICE 'Статус записи пользователя % на тренировку % изменен на active', p_UserID, p_TrainingID;
    ELSE
        -- Создание новой записи
        v_OrderKey := 'order-' || gen_random_uuid();

        INSERT INTO Orders (UserID, WorkoutID, Status, CreatedAt, UpdatedAt)
        VALUES (p_UserID, p_TrainingID, 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        RETURNING OrdersID INTO v_OrdersID;

        INSERT INTO Hub_Orders (OrderID, OrderKey)
        VALUES (v_OrdersID, v_OrderKey);

        INSERT INTO Link_Order_User (OrderKey, UserKey)
        VALUES (v_OrderKey, v_UserKey);

        INSERT INTO Link_Order_Training (OrderKey, TrainingKey)
        VALUES (v_OrderKey, v_TrainingKey);

        -- Обновляем количество участников
        UPDATE Trainings
        SET CurrentParticipants = CurrentParticipants + 1
        WHERE TrainingID = p_TrainingID;

        -- Вставляем новую запись о статусе
        INSERT INTO Satellite_Order_Status (OrderKey, Status, StartDate)
        VALUES (v_OrderKey, 'active', CURRENT_TIMESTAMP);

        RAISE NOTICE 'Пользователь % успешно записан на тренировку %', p_UserID, p_TrainingID;
    END IF;

EXCEPTION
    WHEN OTHERS THEN
        RAISE EXCEPTION 'Произошла ошибка: %', SQLERRM;
END;
$$;

--------------- ОТМЕНА ЗАПИСИ НА ТРЕНИРОВКУ ---------------
CREATE OR REPLACE PROCEDURE Cancel_Training_Registration(
    p_UserID INT,
    p_TrainingID INT
)
LANGUAGE plpgsql AS $$
DECLARE
    v_OrdersID INT;
    v_OrderKey VARCHAR(100);
BEGIN
    -- Проверка существования активной записи
    SELECT o.OrdersID, ho.OrderKey INTO v_OrdersID, v_OrderKey
    FROM Orders o
    JOIN Hub_Orders ho ON ho.OrderID = o.OrdersID
    JOIN Link_Order_User lu ON ho.OrderKey = lu.OrderKey
    JOIN Link_Order_Training lt ON ho.OrderKey = lt.OrderKey
    WHERE o.UserID = p_UserID AND o.WorkoutID = p_TrainingID AND o.Status = 'active';

    IF v_OrdersID IS NULL THEN
        RAISE EXCEPTION 'Активная запись пользователя с ID % на тренировку с ID % не найдена', p_UserID, p_TrainingID;
    END IF;

    -- Обновляем статус записи на 'cancelled'
    UPDATE Orders
    SET Status = 'cancelled', UpdatedAt = CURRENT_TIMESTAMP
    WHERE OrdersID = v_OrdersID;

    -- Завершаем активный статус в спутнике
    UPDATE Satellite_Order_Status
    SET EndDate = CURRENT_TIMESTAMP
    WHERE OrderKey = v_OrderKey AND Status = 'active' AND EndDate IS NULL;

    -- Вставляем новую запись о статусе
    INSERT INTO Satellite_Order_Status (OrderKey, Status, StartDate)
    VALUES (v_OrderKey, 'cancelled', CURRENT_TIMESTAMP);

    -- Обновляем количество участников
    UPDATE Trainings
    SET CurrentParticipants = CurrentParticipants - 1
    WHERE TrainingID = p_TrainingID;

    RAISE NOTICE 'Запись пользователя % на тренировку % успешно отменена', p_UserID, p_TrainingID;

EXCEPTION
    WHEN OTHERS THEN
        RAISE EXCEPTION 'Произошла ошибка: %', SQLERRM;
END;
$$;
