---------------- ВАЛИДАЦИЯ ПУСТЫЕ ПОЛЯ -------------
CREATE OR REPLACE FUNCTION validate_required_fields(
    p_Username VARCHAR DEFAULT NULL,
    p_Password VARCHAR DEFAULT NULL,
    p_Role VARCHAR DEFAULT NULL,
    p_FirstName VARCHAR DEFAULT NULL,
    p_LastName VARCHAR DEFAULT NULL
) RETURNS VOID AS $$
BEGIN
    BEGIN
        IF (p_Username IS NOT NULL AND TRIM(p_Username) = '') OR
           (p_Password IS NOT NULL AND TRIM(p_Password) = '') OR 
           (p_Role IS NOT NULL AND TRIM(p_Role) = '') OR 
           (p_FirstName IS NOT NULL AND TRIM(p_FirstName) = '') OR 
           (p_LastName IS NOT NULL AND TRIM(p_LastName) = '') THEN
            RAISE EXCEPTION 'Все обязательные поля должны быть заполнены';
        END IF;
    EXCEPTION WHEN OTHERS THEN
        RAISE EXCEPTION 'Ошибка в validate_required_fields: %', SQLERRM;
    END;
END;
$$ LANGUAGE plpgsql;

-------------- ВАЛИДАЦИЯ ПАРОЛЯ ----------------
CREATE OR REPLACE FUNCTION validate_password(
    p_Password VARCHAR
)
RETURNS VOID
AS $$
BEGIN
 	BEGIN
    	IF p_Password IS NULL OR length(p_Password) < 8 THEN
        	RAISE EXCEPTION 'Пароль должен быть не менее 8 символов длиной';
    	END IF;
		EXCEPTION WHEN OTHERS THEN
        	RAISE EXCEPTION 'Ошибка в validate_name_fields: %', SQLERRM;
    END;
END;
$$ LANGUAGE plpgsql;

-------------- ВАЛИДАЦИЯ ИМЕНИ И ФАМИЛИИ -----------------
CREATE OR REPLACE FUNCTION validate_name_fields(
    p_FirstName VARCHAR,
    p_LastName VARCHAR
) RETURNS VOID AS $$
BEGIN
    BEGIN
        IF p_FirstName !~ '^[A-Za-zА-Яа-яЁё-]+$' OR 
           p_LastName !~ '^[A-Za-zА-Яа-яЁё-]+$' THEN
            RAISE EXCEPTION 'Имя и Фамилия должны содержать только буквы';
        END IF;
    EXCEPTION WHEN OTHERS THEN
        RAISE EXCEPTION 'Ошибка в validate_name_fields: %', SQLERRM;
    END;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION validate_role(
    p_Role VARCHAR
) RETURNS VOID AS $$
BEGIN
    BEGIN
        IF p_Role NOT IN ('admin', 'trainer', 'user') THEN
            RAISE EXCEPTION 'Роль должна быть либо admin, либо trainer, либо user';
        END IF;
    EXCEPTION WHEN OTHERS THEN
        RAISE EXCEPTION 'Ошибка в validate_role: %', SQLERRM;
    END;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION validate_email(
    p_Email VARCHAR
) RETURNS VOID AS $$
BEGIN
    BEGIN
        IF p_Email IS NULL OR p_Email = '' OR 
           --p_Email !~ '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$' THEN
		    p_Email !~ '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9]+\.[a-zA-Z]{2,3}$' THEN
            RAISE EXCEPTION 'Email должен быть корректным и заполненным';
        END IF;
    EXCEPTION WHEN OTHERS THEN
        RAISE EXCEPTION 'Ошибка в validate_email: %', SQLERRM;
    END;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION validate_phone(
    p_Phone VARCHAR
) RETURNS VOID AS $$
BEGIN
    BEGIN
        IF p_Phone IS NULL OR p_Phone = '' OR 
           p_Phone !~ '^\d{12}$' THEN
            RAISE EXCEPTION 'Номер телефона должен состоять из 12 цифр';
        END IF;
    EXCEPTION WHEN OTHERS THEN
        RAISE EXCEPTION 'Ошибка в validate_phone: %', SQLERRM;
    END;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION validate_Username(
p_UserName VARCHAR
) RETURNS VOID  AS $$
BEGIN
    BEGIN
        IF p_UserName !~ '^[[:alnum:]_-]+$' THEN
            RAISE EXCEPTION 'Username может состоять только из букв цифр и символов "-" и "_"';
        END IF;
    EXCEPTION WHEN OTHERS THEN
        RAISE EXCEPTION 'Ошибка в validate_username: %', SQLERRM;
    END;
END;
$$ LANGUAGE plpgsql;


CREATE OR REPLACE FUNCTION validate_unique_username(
    p_Username VARCHAR
) RETURNS VOID AS $$
DECLARE
    v_UserCount INTEGER;
BEGIN
    BEGIN
        SELECT COUNT(*) INTO v_UserCount FROM Users
        WHERE Username = p_Username;

        IF v_UserCount > 0 THEN
            RAISE EXCEPTION 'Пользователь с таким именем уже существует';
        END IF;
    EXCEPTION WHEN OTHERS THEN
        RAISE EXCEPTION 'Ошибка в validate_unique_username: %', SQLERRM;
    END;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION validate_unique_email(
    p_Email VARCHAR
) RETURNS VOID AS $$
DECLARE
    v_EmailCount INTEGER;
BEGIN
    BEGIN
        SELECT COUNT(*) INTO v_EmailCount FROM Users
        WHERE Email = p_Email;

        IF v_EmailCount > 0 THEN
            RAISE EXCEPTION 'Пользователь с таким email уже существует';
        END IF;
    EXCEPTION WHEN OTHERS THEN
        RAISE EXCEPTION 'Ошибка в validate_unique_email: %', SQLERRM;
    END;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION validate_unique_phone(
    p_Phone VARCHAR
) RETURNS VOID AS $$
DECLARE
    v_PhoneCount INTEGER;
BEGIN
    BEGIN
        SELECT COUNT(*) INTO v_PhoneCount FROM Users
        WHERE Phone = p_Phone;

        IF v_PhoneCount > 0 THEN
            RAISE EXCEPTION 'Пользователь с таким телефоном уже существует';
        END IF;
    EXCEPTION WHEN OTHERS THEN
        RAISE EXCEPTION 'Ошибка в validate_unique_phone: %', SQLERRM;
    END;
END;
$$ LANGUAGE plpgsql;

---------------- проверка можно ли записаться на тренировку ---------
CREATE OR REPLACE FUNCTION Can_User_Register(
    p_UserID INT,
    p_TrainingID INT
) RETURNS BOOLEAN AS $$
DECLARE
    v_TrainingTime TIMESTAMP;
    v_TemplateDuration INT;
    v_CurrentParticipants INT;
    v_MaxParticipants INT;
    v_OverlappingCount INT;
    v_CancelledCount INT;
    v_EndTrainingTime TIMESTAMP;
BEGIN
    SELECT t.DateTime, tmpl.Duration, t.CurrentParticipants, tmpl.MaxParticipants
    INTO v_TrainingTime, v_TemplateDuration, v_CurrentParticipants, v_MaxParticipants
    FROM Trainings t
    JOIN Templates tmpl ON t.TemplateID = tmpl.TemplateID
    WHERE t.TrainingID = p_TrainingID;

    IF v_TrainingTime IS NULL THEN
        RAISE EXCEPTION 'Тренировка с ID % не существует', p_TrainingID;
    END IF;

    v_EndTrainingTime := v_TrainingTime + INTERVAL '1 minute' * v_TemplateDuration;

    IF v_CurrentParticipants >= v_MaxParticipants THEN
        RETURN FALSE; -- Записаться нельзя
    END IF;

    SELECT COUNT(*)
    INTO v_OverlappingCount
    FROM Orders o
    JOIN Trainings t ON o.WorkoutID = t.TrainingID
    WHERE o.UserID = p_UserID
      AND o.Status != 'cancelled' 
      AND (
          (t.DateTime < v_EndTrainingTime AND t.DateTime + INTERVAL '1 minute' * (SELECT Duration FROM Templates WHERE TemplateID = t.TemplateID) > v_TrainingTime)
          OR
          (v_TrainingTime < t.DateTime + INTERVAL '1 minute' * (SELECT Duration FROM Templates WHERE TemplateID = t.TemplateID) AND v_EndTrainingTime > t.DateTime)
      );

    IF v_OverlappingCount > 0 THEN
        RETURN FALSE; -- Пересечение времени
    END IF;

    SELECT COUNT(*)
    INTO v_CancelledCount
    FROM Orders
    WHERE UserID = p_UserID
      AND WorkoutID = p_TrainingID
      AND Status = 'cancelled';

    IF v_CancelledCount > 0 THEN
        RETURN TRUE; 
    END IF;

    RETURN TRUE; 
END;
$$ LANGUAGE plpgsql;

-------------------- проверка для тренировок на пересечение времени/зала ---------
CREATE OR REPLACE FUNCTION Check_Trainer_Training(
    p_TrainerID INT,
    p_TemplateID INT,
    p_DateTime TIMESTAMP,
    p_CenterID INT,
    p_RoomNumber VARCHAR(10)
)
RETURNS BOOLEAN AS $$
DECLARE
    v_TemplateDuration INT;
    v_EndDateTime TIMESTAMP;
BEGIN
    SELECT Duration INTO v_TemplateDuration
    FROM Templates
    WHERE TemplateID = p_TemplateID
    LIMIT 1;  

    -- Время завершения тренировки
    v_EndDateTime := p_DateTime + INTERVAL '1 minute' * v_TemplateDuration;

    IF EXISTS (
        SELECT 1
        FROM Trainings
        WHERE TrainerID = p_TrainerID
          AND Status = 'active'
          AND (
              (DateTime < v_EndDateTime AND (DateTime + INTERVAL '1 minute' * v_TemplateDuration) > p_DateTime)
              OR
              (p_DateTime < (DateTime + INTERVAL '1 minute' * v_TemplateDuration) AND v_EndDateTime > DateTime)
          )
    ) THEN
        RAISE EXCEPTION 'У тренера с ID % уже есть активная тренировка в указанное время или в пересекающийся промежуток времени', p_TrainerID;
    END IF;
	-- уникальность зала
    IF EXISTS (
        SELECT 1
        FROM Trainings
        WHERE CenterID = p_CenterID
          AND RoomNumber = p_RoomNumber
          AND (
              (DateTime < v_EndDateTime AND (DateTime + INTERVAL '1 minute' * v_TemplateDuration) > p_DateTime)
              OR
              (p_DateTime < (DateTime + INTERVAL '1 minute' * v_TemplateDuration) AND v_EndDateTime > DateTime)
          )
    ) THEN
        RAISE EXCEPTION 'Тренировка уже запланирована в центре % в зале % на дату %',
                        p_CenterID, p_RoomNumber, p_DateTime;
    END IF;

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;


------------------ изминение статуса абонемента на истекший -------------
CREATE OR REPLACE FUNCTION Check_Expired_Subscriptions()
RETURNS VOID AS $$
BEGIN
    UPDATE User_Subscriptions
    SET Status = 'expired'
    WHERE Status = 'active' AND EndDate <= CURRENT_DATE;
END;
$$ LANGUAGE plpgsql;

-------------- изменение статуса тренировки на закрыта для записи --------

CREATE OR REPLACE FUNCTION Close_Expired_Trainings()
RETURNS VOID AS $$
BEGIN
    UPDATE Trainings
    SET Status = 'closed'
    WHERE Status = 'active' AND DateTime <= CURRENT_TIMESTAMP;
END;
$$ LANGUAGE plpgsql;

---------- СТАТИСТИКА ПОСЕЩЕНИЙ -------------
CREATE OR REPLACE FUNCTION Get_Training_Statistics(
    training_name VARCHAR,
    start_date DATE,
    end_date DATE
)
RETURNS TABLE (
    center_name VARCHAR,
    training_title VARCHAR,
    total_sessions INT,
    total_participants INT,
    avg_participants NUMERIC
) AS $$
BEGIN
    BEGIN
        RETURN QUERY
        SELECT 
            c.CenterName AS center_name,
            t.Title AS training_title,
            COUNT(tr.TrainingID)::INTEGER AS total_sessions,
            COALESCE(SUM(tr.CurrentParticipants), 0)::INTEGER AS total_participants,
            ROUND(COALESCE(SUM(tr.CurrentParticipants), 0)::NUMERIC / NULLIF(COUNT(tr.TrainingID), 0), 2) AS avg_participants
        FROM Trainings tr
        INNER JOIN Centers c ON tr.CenterID = c.CenterID
        INNER JOIN Templates t ON tr.TemplateID = t.TemplateID
        WHERE t.Title = training_name
          AND tr.Status IN ('active', 'closed') 
          AND tr.DateTime BETWEEN start_date AND end_date 
        GROUP BY c.CenterName, t.Title
        ORDER BY total_participants DESC;
    EXCEPTION WHEN OTHERS THEN
        RAISE WARNING 'Произошла ошибка: %', SQLERRM;
        RETURN;
    END;
END;
$$ LANGUAGE plpgsql;

----------------- СТАТИСТИКА ПОСЕЩЕНИЙ В ПРОЦЕНТАХ -------------------
CREATE OR REPLACE FUNCTION Get_Center_Training_Percentage(
    center_name_filter VARCHAR DEFAULT NULL
)
RETURNS TABLE (
    center_name VARCHAR,
    training_title VARCHAR,
    total_orders INT,
    total_participants INT,
    percentage NUMERIC
) AS $$
BEGIN
    IF center_name_filter IS NOT NULL THEN
        IF NOT EXISTS (SELECT 1 FROM Centers WHERE CenterName = center_name_filter) THEN
            RAISE EXCEPTION 'Фитнес центр с названием "%" не существует', center_name_filter;
        END IF;
    END IF;

    BEGIN
        RETURN QUERY
        SELECT 
            c.CenterName AS center_name,
            t.Title AS training_title,
            COUNT(tr.TrainingID)::INTEGER AS total_orders,
            COALESCE(SUM(tr.CurrentParticipants), 0)::INTEGER AS total_participants,
            ROUND(
                (COALESCE(SUM(tr.CurrentParticipants), 0)::NUMERIC / NULLIF(SUM(SUM(tr.CurrentParticipants)) OVER (PARTITION BY c.CenterID), 0)) * 100, 
                2
            ) AS percentage
        FROM Trainings tr
        INNER JOIN Centers c ON tr.CenterID = c.CenterID
        INNER JOIN Templates t ON tr.TemplateID = t.TemplateID
        WHERE tr.Status IN ('active', 'closed')
          AND DATE_TRUNC('month', tr.DateTime) = DATE_TRUNC('month', CURRENT_DATE)
          AND (center_name_filter IS NULL OR c.CenterName = center_name_filter) -- фильтрация по центру
        GROUP BY c.CenterName, c.CenterID, t.Title
        ORDER BY c.CenterName, percentage DESC;
    EXCEPTION WHEN OTHERS THEN
        RAISE WARNING 'Произошла ошибка: %', SQLERRM;
        RETURN;
    END;
END;
$$ LANGUAGE plpgsql;

--------------- статистика по центрам и разным тренировкам ------------
CREATE OR REPLACE FUNCTION Get_Center_Training_Statistics(
    center_name VARCHAR,
    start_date DATE,
    end_date DATE
)
RETURNS TABLE (
    training_title VARCHAR,
    total_sessions INT,
    total_participants INT,
    avg_participants NUMERIC
) AS $$
BEGIN
    BEGIN
        RETURN QUERY
        SELECT 
            t.Title AS training_title,
            COUNT(tr.TrainingID)::INTEGER AS total_sessions,
            COALESCE(SUM(tr.CurrentParticipants), 0)::INTEGER AS total_participants,
            ROUND(COALESCE(SUM(tr.CurrentParticipants), 0)::NUMERIC / NULLIF(COUNT(tr.TrainingID), 0), 2) AS avg_participants
        FROM Trainings tr
        INNER JOIN Centers c ON tr.CenterID = c.CenterID
        INNER JOIN Templates t ON tr.TemplateID = t.TemplateID
        WHERE c.CenterName = center_name
          AND tr.Status IN ('active', 'closed') 
          AND tr.DateTime BETWEEN start_date AND end_date 
        GROUP BY t.Title
        ORDER BY total_participants DESC;
    EXCEPTION WHEN OTHERS THEN
        RAISE WARNING 'Произошла ошибка: %', SQLERRM;
        RETURN;
    END;
END;
$$ LANGUAGE plpgsql;

---------------------- ВЫВОД ВСЕХ АКТИВНЫХ ЗАПИСЕЙ ПОЛЬЗОВАТЕЛЯ ---------------
CREATE OR REPLACE FUNCTION get_active_user_trainings(user_id INT)
RETURNS TABLE (
    order_id INT,
    trainer_first_name VARCHAR,
    trainer_last_name VARCHAR,
    trainer_phone VARCHAR,
    template_title VARCHAR,
    training_datetime TIMESTAMP,
    room_number VARCHAR,
    price DECIMAL(10, 2),
    status VARCHAR
) AS $$
BEGIN
    RETURN QUERY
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
    INNER JOIN Users u ON trn.UserID = u.UserID
    INNER JOIN Templates tm ON tr.TemplateID = tm.TemplateID
    WHERE o.UserID = user_id
      AND o.Status = 'active'
      AND tr.DateTime > CURRENT_TIMESTAMP -- Только будущие тренировки
      AND tr.Status = 'active' -- Только активные тренировки
    ORDER BY tr.DateTime;
	
	EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Произошла ошибка: %', SQLERRM;
        RETURN;

END;
$$ LANGUAGE plpgsql;



------------ ТРЕНЕРОВКИ -------------
CREATE OR REPLACE FUNCTION get_all_trainings(
    center_name_filter VARCHAR DEFAULT NULL
)
RETURNS TABLE (
    TrainingID INT,
    RoomNumber VARCHAR,
    DateTime TIMESTAMP,
    TrainingStatus VARCHAR,
    CurrentParticipants INT,
    Price DECIMAL(10, 2),
    TrainerID INT,
    Specialization VARCHAR,
    ExperienceYears INT,
    TrainerUserID INT,
    TrainerUsername VARCHAR,
    TrainerFirstName VARCHAR,
    TrainerLastName VARCHAR,
    TrainerEmail VARCHAR,
    TrainerPhone VARCHAR,
    TemplateID INT,
    TemplateTitle VARCHAR,
    TemplateDescription TEXT,
    TemplateDuration INT,
    TemplateMaxParticipants INT,
    CenterID INT,
    CenterName VARCHAR,
    Address VARCHAR
)
AS $$
BEGIN
        RETURN QUERY
    SELECT 
        *
    FROM All_Trainings at
    WHERE center_name_filter IS NULL OR at.CenterName ILIKE '%' || center_name_filter || '%';
	
    EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Произошла ошибка: %', SQLERRM;
        RETURN;

END;
$$ LANGUAGE plpgsql;

--SELECT * FROM get_all_trainings();

--------------------- ВЫВОД ВСЕХ АКТИВНЫХ ТРЕНИРОВОК -----------
CREATE OR REPLACE FUNCTION get_active_trainings(
    center_name_filter VARCHAR DEFAULT NULL
)
RETURNS TABLE (
    TrainingID INT,
    RoomNumber VARCHAR,
    DateTime TIMESTAMP,
    TrainingStatus VARCHAR,
    CurrentParticipants INT,
    Price DECIMAL(10, 2),
    TrainerID INT,
    Specialization VARCHAR,
    ExperienceYears INT,
    TrainerUserID INT,
    TrainerUsername VARCHAR,
    TrainerFirstName VARCHAR,
    TrainerLastName VARCHAR,
    TrainerEmail VARCHAR,
    TrainerPhone VARCHAR,
    TemplateID INT,
    TemplateTitle VARCHAR,
    TemplateDescription TEXT,
    TemplateDuration INT,
    TemplateMaxParticipants INT,
    CenterID INT,
    CenterName VARCHAR,
    Address VARCHAR
)
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        *
    FROM All_Trainings at
    WHERE at.TrainingStatus = 'active'
      AND (center_name_filter IS NULL OR at.CenterName ILIKE '%' || center_name_filter || '%');
	
    EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Произошла ошибка: %', SQLERRM;
        RETURN;

END;
$$ LANGUAGE plpgsql;


--SELECT * FROM get_active_trainings();

------------- ВЫБОР КОНКРЕТНОЙ ТРЕНИРОВКИ ------------------
CREATE OR REPLACE FUNCTION get_training_by_id(training_id INT)
RETURNS TABLE (
    TrainingID INT,
    RoomNumber VARCHAR,
    DateTime TIMESTAMP,
    TrainingStatus VARCHAR,
    CurrentParticipants INT,
    Price DECIMAL(10, 2),
    TrainerID INT,
    Specialization VARCHAR,
    ExperienceYears INT,
    TrainerUserID INT,
    TrainerUsername VARCHAR,
    TrainerFirstName VARCHAR,
    TrainerLastName VARCHAR,
    TrainerEmail VARCHAR,
    TrainerPhone VARCHAR,
    TemplateID INT,
    TemplateTitle VARCHAR,
    TemplateDescription TEXT,
    TemplateDuration INT,
    TemplateMaxParticipants INT,
    CenterID INT,
    CenterName VARCHAR,
    Address VARCHAR
)
AS $$
BEGIN
    RETURN QUERY
    SELECT *
    FROM All_Trainings
    WHERE All_Trainings.TrainingID = training_id;

	EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Произошла ошибка: %', SQLERRM;
        RETURN;

END;
$$ LANGUAGE plpgsql;

--SELECT * FROM get_training_by_id(1);

--------------- ДЛЯ ФИЛЬТРАЦИИ ТРЕНИРОВОК ПО НАЗВАНИЮ --------------
CREATE OR REPLACE FUNCTION get_trainings_by_template_name(
    template_name VARCHAR,
    center_name_filter VARCHAR DEFAULT NULL
)
RETURNS TABLE (
    TrainingID INT,
    RoomNumber VARCHAR,
    DateTime TIMESTAMP,
    TrainingStatus VARCHAR,
    CurrentParticipants INT,
    Price DECIMAL(10, 2),
    TrainerID INT,
    Specialization VARCHAR,
    ExperienceYears INT,
    TrainerUserID INT,
    TrainerUsername VARCHAR,
    TrainerFirstName VARCHAR,
    TrainerLastName VARCHAR,
    TrainerEmail VARCHAR,
    TrainerPhone VARCHAR,
    TemplateID INT,
    TemplateTitle VARCHAR,
    TemplateDescription TEXT,
    TemplateDuration INT,
    TemplateMaxParticipants INT,
    CenterID INT,
    CenterName VARCHAR,
    Address VARCHAR
)
AS $$
BEGIN
    RETURN QUERY
    SELECT *
    FROM All_Trainings
    WHERE All_Trainings.TemplateTitle ILIKE '%' || template_name || '%'
      AND All_Trainings.TrainingStatus = 'active'
      AND (center_name_filter IS NULL OR All_Trainings.CenterName ILIKE '%' || center_name_filter || '%');

    EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Произошла ошибка: %', SQLERRM;
        RETURN;

END;
$$ LANGUAGE plpgsql;


--SELECT * FROM get_trainings_by_template_name('Yoga');

--------------- ФИЛЬТРАЦИЯ ПО ДАТЕ -------------
CREATE OR REPLACE FUNCTION get_trainings_by_date(
training_date TIMESTAMP,
center_name_filter VARCHAR DEFAULT NULL
)
RETURNS TABLE (
    TrainingID INT,
    RoomNumber VARCHAR,
    DateTime TIMESTAMP,
    TrainingStatus VARCHAR,
    CurrentParticipants INT,
    Price DECIMAL(10, 2),
    TrainerID INT,
    Specialization VARCHAR,
    ExperienceYears INT,
    TrainerUserID INT,
    TrainerUsername VARCHAR,
    TrainerFirstName VARCHAR,
    TrainerLastName VARCHAR,
    TrainerEmail VARCHAR,
    TrainerPhone VARCHAR,
    TemplateID INT,
    TemplateTitle VARCHAR,
    TemplateDescription TEXT,
    TemplateDuration INT,
    TemplateMaxParticipants INT,
    CenterID INT,
    CenterName VARCHAR,
    Address VARCHAR
)
LANGUAGE plpgsql AS $$
BEGIN
    IF training_date IS NULL THEN
        RAISE EXCEPTION 'Дата тренировки должна быть указана';
    END IF;

    IF training_date < now() THEN
        RAISE EXCEPTION 'Дата тренировки не может быть в прошлом';
    ELSIF training_date > now() + interval '1 month' THEN
        RAISE EXCEPTION 'Дата тренировки не может быть позже, чем через месяц от текущей даты';
    END IF;

    RETURN QUERY
    SELECT *
    FROM All_Trainings
    WHERE All_Trainings.TrainingStatus = 'active'
      AND All_Trainings.DateTime::DATE = training_date::DATE
	   AND (center_name_filter IS NULL OR All_Trainings.CenterName ILIKE '%' || center_name_filter || '%');

EXCEPTION
    WHEN OTHERS THEN
        RAISE EXCEPTION 'Произошла ошибка: %', SQLERRM;
END;
$$;

--SELECT * FROM get_trainings_by_date('2024-12-13');

--------------- сортировка по различным критериям -------------
CREATE OR REPLACE FUNCTION get_sorted_trainings(
    sort_by VARCHAR,
    sort_direction VARCHAR DEFAULT 'asc',
	center_name_filter VARCHAR DEFAULT NULL
)
RETURNS TABLE (
    TrainingID INT,
    RoomNumber VARCHAR,
    DateTime TIMESTAMP,
    TrainingStatus VARCHAR,
    CurrentParticipants INT,
    Price DECIMAL(10, 2),
    TrainerID INT,
    Specialization VARCHAR,
    ExperienceYears INT,
    TrainerUserID INT,
    TrainerUsername VARCHAR,
    TrainerFirstName VARCHAR,
    TrainerLastName VARCHAR,
    TrainerEmail VARCHAR,
    TrainerPhone VARCHAR,
    TemplateID INT,
    TemplateTitle VARCHAR,
    TemplateDescription TEXT,
    TemplateDuration INT,
    TemplateMaxParticipants INT,
    CenterID INT,
    CenterName VARCHAR,
    Address VARCHAR
)
LANGUAGE plpgsql AS $$
BEGIN
    IF sort_by NOT IN ('date', 'price', 'participants') THEN
        RAISE EXCEPTION 'Некорректное значение sort_by: %, допустимые значения: date, price, participants', sort_by
        USING HINT = 'Используйте одно из следующих значений: date, price, participants.';
    END IF;

    IF lower(sort_direction) NOT IN ('asc', 'desc') THEN
        RAISE EXCEPTION 'Некорректное значение sort_direction: %, допустимые значения: asc, desc', sort_direction
        USING HINT = 'Укажите направление сортировки: asc для возрастания или desc для убывания.';
    END IF;

	 -- Проверка наличия центра
    IF center_name_filter IS NOT NULL THEN
        PERFORM 1
        FROM All_Trainings
        WHERE All_Trainings.CenterName ILIKE '%' || center_name_filter || '%'
        LIMIT 1;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Центр с названием "%" не найден', center_name_filter;
        END IF;
    END IF;
	
    RETURN QUERY EXECUTE format(
        'SELECT *
         FROM All_Trainings
         WHERE TrainingStatus = ''active''
		   AND (%L IS NULL OR CenterName ILIKE ''%%'' || %L || ''%%'')
         ORDER BY %I %s',
		  center_name_filter, center_name_filter,
        CASE 
            WHEN sort_by = 'date' THEN 'datetime'
            WHEN sort_by = 'price' THEN 'price'
            WHEN sort_by = 'participants' THEN 'currentparticipants'
        END,
        CASE 
            WHEN lower(sort_direction) = 'desc' THEN 'DESC'
            ELSE 'ASC'
        END
    );

EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Произошла ошибка: %', SQLERRM;
        RAISE;
END;
$$;

--------------- АБОНЕМЕНТЫ ------------------
CREATE OR REPLACE FUNCTION get_all_subscriptions()
RETURNS TABLE (
    SubscriptionID INT,
    Title VARCHAR,
    Duration INT,
    Price DECIMAL(10, 2),
    Status VARCHAR,
    Description TEXT,
    CreatedAt TIMESTAMP
)
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        *
    FROM 
        Subscriptions WHERE Subscriptions.Status = 'active';
EXCEPTION
    WHEN OTHERS THEN
        RAISE WARNING 'Ошибка при получении данных из таблицы Subscriptions: %', SQLERRM;
        RETURN QUERY SELECT NULL, NULL, NULL, NULL, NULL, NULL, NULL;
END;
$$ LANGUAGE plpgsql;


----------- вывод абонементов по проболжительности действия -----------
CREATE OR REPLACE FUNCTION get_subscriptions_by_duration(min_duration INT, max_duration INT)
RETURNS TABLE (
    SubscriptionID INT,
    Title VARCHAR,
    Duration INT,
    Price DECIMAL(10, 2),
    Status VARCHAR,
    Description TEXT,
    CreatedAt TIMESTAMP
)
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        s.SubscriptionID,
        s.Title,
        s.Duration,
        s.Price,
        s.Status,
        s.Description,
        s.CreatedAt
    FROM 
        Subscriptions s
    WHERE s.Status = 'active' AND
        s.Duration BETWEEN min_duration AND max_duration;
	
	EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Произошла ошибка: %', SQLERRM;
        RETURN;

END;
$$ LANGUAGE plpgsql;


--SELECT * FROM get_subscriptions_by_duration(1, 365);

--------------- СОРТИРОВКА АБОНЕМЕНТОВ ПО ЦЕНЕ --------------------
CREATE OR REPLACE FUNCTION get_subscriptions_sorted_by_price(order_type VARCHAR)
RETURNS TABLE (
    SubscriptionID INT,
    Title VARCHAR,
    Duration INT,
    Price DECIMAL(10, 2),
    Status VARCHAR,
    Description TEXT,
    CreatedAt TIMESTAMP
)
AS $$
BEGIN
    IF order_type = 'asc' THEN
        RETURN QUERY
        SELECT 
           *
        FROM 
            Subscriptions s
		WHERE s.Status = 'active'
        ORDER BY 
            s.Price ASC;
    ELSIF order_type = 'desc' THEN
        RETURN QUERY
        SELECT 
           *
        FROM 
            Subscriptions s
		WHERE s.Status = 'active'
        ORDER BY 
            s.Price DESC;
    ELSE
        RAISE EXCEPTION 'Ошибка параметра: использовать "asc" или "desc"';
    END IF;

	EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Произошла ошибка: %', SQLERRM;
        RETURN;
END;
$$ LANGUAGE plpgsql;


------------ ДОКИНУТЬ НА ВСЕ ФУНКЦИИ ОБРАБОТКУ ПУСТЫХ ВОЗРАЩЕНИЙ
--------------- ЦЕНТРЫ ---------------
CREATE OR REPLACE FUNCTION get_all_centers()
RETURNS TABLE (
    CenterID INT,
    CenterName VARCHAR,
    Address VARCHAR,
    Phone VARCHAR,
    Email VARCHAR,
    CreatedAt TIMESTAMP
)
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        *
    FROM 
        Centers;
EXCEPTION
    WHEN OTHERS THEN
        RAISE WARNING 'Ошибка при получении данных из таблицы Centers: %', SQLERRM;
        RETURN QUERY SELECT NULL, NULL, NULL, NULL, NULL, NULL;
END;
$$ LANGUAGE plpgsql;


-------------- ПОЛУЧЕНИЕ ЦЕНТРА ПО НАЗВАНИЮ ЦЕНТРОВ ----------
--DROP FUNCTION get_centers_by_name(center_name VARCHAR);

CREATE OR REPLACE FUNCTION get_centers_by_name(center_name VARCHAR)
RETURNS TABLE (
    CenterID INT,
    CenterName VARCHAR,
    Address VARCHAR,
    Phone VARCHAR,
    Email VARCHAR,
    CreatedAt TIMESTAMP
)
AS $$
BEGIN
    RETURN QUERY
    SELECT 
		*
    FROM 
        Centers Centers
    WHERE 
        Centers.CenterName ILIKE '%' || center_name || '%';
EXCEPTION
    WHEN OTHERS THEN
        RAISE WARNING 'Ошибка при фильтрации центров по названию: %', SQLERRM;
        RETURN QUERY SELECT NULL, NULL, NULL, NULL, NULL, NULL;
END;
$$ LANGUAGE plpgsql;


-- SELECT * FROM get_all_centers();
-- SELECT * FROM get_centers_by_name('Gym');

------------ ВЫВОД ВСЕХ ПОЛЬЗОВАТЕЛЕЙ НА КОНКРЕТНО ТРЕНИРОВКЕ --------
CREATE OR REPLACE FUNCTION get_users_for_training(training_id INT)
RETURNS TABLE (
    OrdersID INT,
    UserID INT,
    FirstName VARCHAR,
    LastName VARCHAR,
    Email VARCHAR,
    Phone VARCHAR,
    TrainingID INT,
    TrainingStatus VARCHAR,
    TrainingTitle VARCHAR,
    MaxParticipants INT,
    Center VARCHAR,
    RoomNumber VARCHAR,
    TrainingDate TIMESTAMP,
    CurrentParticipants INT,
    OrderStatus VARCHAR,
    CreatedAt TIMESTAMP,
    UpdatedAt TIMESTAMP
)
LANGUAGE plpgsql AS $$
BEGIN
    RETURN QUERY
    SELECT 
        r.OrdersID,
        r.UserID,
        r.FirstName,
        r.LastName,
        r.Email,
        r.Phone,
        r.TrainingID,
        r.TrainingStatus,
        r.TrainingTitle,
        r.MaxParticipants,
        r.Center,
        r.RoomNumber,
        r.TrainingDate,
        r.CurrentParticipants,
        r.Status AS OrderStatus,
        r.CreatedAt,
        r.UpdatedAt
    FROM 
        Trainer_Client_Registrations r
    WHERE 
        r.TrainingID = training_id
        AND r.Status = 'active';
	
	EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Произошла ошибка: %', SQLERRM;
        RETURN;
END;
$$;

--SELECT * FROM get_users_for_training(6);

CREATE OR REPLACE FUNCTION get_cancelled_users_for_training(training_id INT)
RETURNS TABLE (
    OrdersID INT,
    UserID INT,
    FirstName VARCHAR,
    LastName VARCHAR,
    Email VARCHAR,
    Phone VARCHAR,
    TrainingID INT,
    TrainingStatus VARCHAR,
    TrainingTitle VARCHAR,
    MaxParticipants INT,
    Center VARCHAR,
    RoomNumber VARCHAR,
    TrainingDate TIMESTAMP,
    CurrentParticipants INT,
    OrderStatus VARCHAR,
    CreatedAt TIMESTAMP,
    UpdatedAt TIMESTAMP
)
LANGUAGE plpgsql AS $$
BEGIN
    RETURN QUERY
    SELECT 
        r.OrdersID,
        r.UserID,
        r.FirstName,
        r.LastName,
        r.Email,
        r.Phone,
        r.TrainingID,
        r.TrainingStatus,
        r.TrainingTitle,
        r.MaxParticipants,
        r.Center,
        r.RoomNumber,
        r.TrainingDate,
        r.CurrentParticipants,
        r.Status AS OrderStatus,
        r.CreatedAt,
        r.UpdatedAt
    FROM 
        Trainer_Client_Registrations r
    WHERE 
        r.TrainingID = training_id
        AND r.Status = 'cancelled';
	
	EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Произошла ошибка: %', SQLERRM;
        RETURN;
END;
$$;

--select * from get_cancelled_users_for_training(6);
--DROP  FUNCTION get_users_for_training;

----------------- ВЫВОД ВСЕХ ТРЕНИРОВОК ДЛЯ КОНКРЕТНОГО ТРЕНЕРА ----------------
CREATE OR REPLACE FUNCTION get_active_trainings_for_trainer(
    p_TrainerID INT
)
RETURNS TABLE (
    TrainingID INT,
    RoomNumber VARCHAR,
    DateTime TIMESTAMP,
    TrainingStatus VARCHAR,
    CurrentParticipants INT,
    Price DECIMAL(10, 2),
    TrainerID INT,
    Specialization VARCHAR,
    ExperienceYears INT,
    TrainerUserID INT,
    TrainerUsername VARCHAR,
    TrainerFirstName VARCHAR,
    TrainerLastName VARCHAR,
    TrainerEmail VARCHAR,
    TrainerPhone VARCHAR,
    TemplateID INT,
    TemplateTitle VARCHAR,
    TemplateDescription TEXT,
    TemplateDuration INT,
    TemplateMaxParticipants INT,
    CenterID INT,
    CenterName VARCHAR,
    Address VARCHAR
)
LANGUAGE plpgsql AS $$
BEGIN
    RETURN QUERY
    SELECT 
		*
    FROM 
        All_Trainings
    WHERE 
        All_Trainings.TrainerID = p_TrainerID
        AND All_Trainings.TrainingStatus = 'active';
	
	EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Произошла ошибка: %', SQLERRM;
        RETURN;
END;
$$;

--select * from get_active_trainings_for_trainer(2);

--------------------- ВЫВОД ВСЕХ ТРЕНЕРОВ -------------
--drop function get_all_trainers()

CREATE OR REPLACE FUNCTION get_all_trainers()
RETURNS TABLE (
    UserID INT,
    Username VARCHAR(50),
    Email VARCHAR(100),
    Phone VARCHAR(15),
    FirstName VARCHAR(50),
    LastName VARCHAR(50),
    TrainerID INT,
    Specialization VARCHAR(100),
    Description TEXT,
    ExperienceYears INT,
    CreatedAt TIMESTAMP
)
LANGUAGE plpgsql AS $$
BEGIN
    RETURN QUERY
    SELECT 
        OriginalUserId,
        OriginalUsername,
        OriginalEmail,
        OriginalPhone,
        OriginalFirstName,
        OriginalLastName,
       	TrainerIdentificator,
      	TrainerSpecialization,
   		TrainerDescription,
    	TrainerExperienceYears,
        TrainerCreatedAt
    FROM 
        Trainer_info;
	EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Произошла ошибка: %', SQLERRM;
        RETURN;
END;
$$;

-------- ВЫВОД АКТИВНЫХ АБОНЕМЕНТОВ ДЛЯ ПОЛЬЗОВАТЕЛЯ ----------
CREATE OR REPLACE FUNCTION Get_Active_Subscription(p_UserID INT)
RETURNS TABLE (
    SubscriptionTitle VARCHAR(100),
    SubscriptionDuration INT,
    SubscriptionPrice DECIMAL(10, 2),
    StartDate DATE,
    EndDate DATE
) AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM Users WHERE UserID = p_UserID) THEN
        RAISE EXCEPTION 'Пользователь с ID % не найден', p_UserID;
    END IF;

    RETURN QUERY
    SELECT 
        s.Title,
        s.Duration,
        s.Price,
        us.StartDate,
        us.EndDate
    FROM 
        User_Subscriptions us
    JOIN 
        Subscriptions s ON us.SubscriptionID = s.SubscriptionID
    WHERE 
        us.UserID = p_UserID
        AND us.Status = 'active';  -- Фильтруем по статусу активного абонемента
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'У пользователя с ID % нет активного абонемента', p_UserID;
    END IF;
	
	EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Произошла ошибка: %', SQLERRM;
        RETURN;
END;
$$ LANGUAGE plpgsql;

---------------- ФУНКЦИЯ ДЛЯ ПРОСМОТРА ИСТОРИИ ПОЛЬЗОВАТЕЛЯ ---------

CREATE OR REPLACE FUNCTION get_user_training_history(p_user_id INT)
RETURNS TABLE(
    TrainingTitle VARCHAR,
    TrainingDateTime TIMESTAMP,
    Username VARCHAR,
	Status VARCHAR,
    StartDate TIMESTAMP,
    EndDate TIMESTAMP,
    FirstName VARCHAR,
    LastName VARCHAR,
    OrderKey VARCHAR
) AS $$
BEGIN
    RETURN QUERY
    SELECT DISTINCT
	 	t.Title AS TrainingTitle,
		tr.DateTime AS TrainingDateTime,
        u.Username,
		sos.Status,
        sos.StartDate,
        sos.EndDate,
        u.FirstName,
        u.LastName,
        o.OrderKey
    FROM Users u
    JOIN Hub_Users hu ON u.UserID = hu.UserID
    JOIN Link_Order_User lou ON hu.UserKey = lou.UserKey 
    JOIN Hub_Orders o ON lou.OrderKey = o.OrderKey
    JOIN Link_Order_Training lot ON o.OrderKey = lot.OrderKey
    JOIN Hub_Trainings ht ON lot.TrainingKey = ht.TrainingKey 
    JOIN Trainings tr ON ht.TrainingID = tr.TrainingID
    JOIN Templates t ON tr.TemplateID = t.TemplateID 
    JOIN Satellite_Order_Status sos ON o.OrderKey = sos.OrderKey
    WHERE u.UserID = p_user_id
    ORDER BY sos.StartDate DESC;

	EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Произошла ошибка: %', SQLERRM;
        RETURN;
END;
$$ LANGUAGE plpgsql;


--------------- ПРОСМОТР ВСЕХ ПОЛЬЗОВАТЕЛЕЙ ДЛЯ АДМИНА------------
CREATE OR REPLACE FUNCTION view_users_for_admin()
RETURNS TABLE (
    UserID INT,
    Username VARCHAR,
    Role VARCHAR,
    Email VARCHAR,
    Phone VARCHAR,
    FirstName VARCHAR,
    LastName VARCHAR,
    CreatedAt TIMESTAMP
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        u.UserID,
        u.Username,
        u.Role,
        u.Email,
        u.Phone,
        u.FirstName,
        u.LastName,
        u.CreatedAt
    FROM Users u ORDER BY u.UserID;
END;
$$ LANGUAGE plpgsql;

