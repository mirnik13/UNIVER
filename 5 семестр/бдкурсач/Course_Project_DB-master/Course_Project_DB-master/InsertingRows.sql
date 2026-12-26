---------------- ВСТАВКА СТРОК -----------------------

------------- ГЕНЕРАЦИЯ ПОЛЬЗОВАТЕЛЕЙ ------------
CREATE OR REPLACE FUNCTION generate_users(batch_size INT DEFAULT 10)
RETURNS VOID AS $$
DECLARE
    first_names TEXT[] := ARRAY['Алексей', 'Ольга', 'Егор', 'Владислав', 'Алеся', 'Виктория', 'Максим', 'Антон', 'Стефания', 'Александр', 'Анастасия', 'Дмитрий'];
    last_names TEXT[] := ARRAY['Орешко', 'Юхимук', 'Дятко', 'Рубин', 'Шупенько', 'Гончар', 'Панченко', 'Шутько', 'Грицкевич', 'Кантарович', 'Дубовик', 'Гоман'];
    counter INT;
    username TEXT;
    email TEXT;
    phone TEXT;
    first_name TEXT;
    last_name TEXT;
    password TEXT;
    hashed_password TEXT;
    v_UserID INT;
    v_UserKey VARCHAR(100);
BEGIN
    SELECT COALESCE(MAX(UserId), 0) + 1 INTO counter FROM public.users;
    FOR i IN 0..(batch_size - 1) LOOP
        username := 'user_' || (counter + i);
        email := 'user' || (counter + i) || '@gmail.com';
        phone := '37533' || LPAD((counter + i)::TEXT, 7, '0');
        first_name := first_names[(random() * (array_length(first_names, 1) - 1) + 1)::INT];
        last_name := last_names[(random() * (array_length(last_names, 1) - 1) + 1)::INT];
        password := 'Password123'; -- Здесь вы можете сгенерировать случайный пароль, если нужно
        hashed_password := crypt(password, gen_salt('bf')); -- Хеширование пароля

        BEGIN
            INSERT INTO public.users (Username, PasswordHash, Role, Email, Phone, FirstName, LastName)
            VALUES (username, hashed_password, 'user', email, phone, first_name, last_name)
            RETURNING UserID INTO v_UserID;

            IF v_UserID IS NULL THEN
                RAISE NOTICE 'Ошибка: UserID не был возвращен для пользователя %', username;
            END IF;

            v_UserKey := 'uuid-' || gen_random_uuid(); 
            INSERT INTO Hub_Users (UserID, UserKey)
            VALUES (v_UserID, v_UserKey);

            RAISE NOTICE 'Пользователь % успешно зарегистрирован и добавлен в хаб', username;

        EXCEPTION 
            WHEN OTHERS THEN
                RAISE NOTICE 'Ошибка при вставке пользователя: %, %', username, SQLERRM;
        END;
    END LOOP;
END;
$$ LANGUAGE plpgsql;


--CREATE INDEX idx_users_username ON public.Users (Username);
--drop index idx_users_username

--EXPLAIN ANALYZE SELECT username FROM public.USERS WHERE username = 'user_10054';

-- Вызов функции
SELECT * from generate_users(10);

select * from public.HUB_USERS;
select * from public.users order by userId desc;
select * from public.users;

------------------ ГЕНЕРАЦИЯ ЦЕНТРОВ -------------
CREATE OR REPLACE FUNCTION Generate_Center_Records(num_records INT)
RETURNS VOID AS $$
DECLARE
    addresses TEXT[] := ARRAY[
        'Белорусская ',
        'Бобруйская ',
        'Машерова ',
        'Ленина ',
        'Юбилейная '
    ];
    center_name VARCHAR(100);
    address VARCHAR(100);
    phone VARCHAR(15);
    email VARCHAR(100);
    street_number INT;
BEGIN
    FOR i IN 1..num_records LOOP
        street_number := FLOOR(RANDOM() * 90) + 10;  -- Генерация числа от 10 до 99

        address := addresses[FLOOR(RANDOM() * array_length(addresses, 1)) + 1] || street_number || ', Минск';

		center_name := 'Fitness ' || address;	
        phone := '37533802' || LPAD(FLOOR(RANDOM() * 10000)::TEXT, 4, '0');

        email := 'info_' || LPAD(FLOOR(RANDOM() * 10000)::TEXT, 4, '0') || '@fitness.com';

        BEGIN
            CALL add_center(center_name, address, phone, email);
        EXCEPTION
            WHEN unique_violation THEN
                RAISE NOTICE 'Запись с CenterName: %, Address: %, Email: % уже существует, пропускаем.', center_name, address, email;
        END;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

SELECT Generate_Center_Records(5);

---------------- ГЕНЕРАЦИЯ АБОНЕМЕНТОВ ----------------
CREATE OR REPLACE FUNCTION Generate_Subscriptions(num_records INT)
RETURNS VOID AS $$
DECLARE
    durations INT[] := ARRAY[10, 30, 90, 180, 365];  
    title VARCHAR(100);
    duration INT;
    price DECIMAL(10, 2);
    description TEXT;
BEGIN
    FOR i IN 1..num_records LOOP
        duration := durations[(i - 1) % array_length(durations, 1) + 1];

        title := 'Абонемент на ' || duration || ' дней';
        description := 'Этот абонемент предоставляет доступ в зал на ' || duration || ' дней.';

        price := duration * 5;

        CALL Add_Subscription(title, duration, price, description);
    END LOOP;
END;
$$ LANGUAGE plpgsql;

select Generate_Subscriptions(5);

-------------- ГЕНЕРАЦИЯ ТРЕНЕРОВ -------------------
CREATE OR REPLACE FUNCTION generate_trainers(batch_size INT DEFAULT 20)
RETURNS VOID AS $$
DECLARE
    first_names TEXT[] := ARRAY['Алексей', 'Ольга', 'Егор', 'Владислав', 'Алеся', 'Виктория', 'Максим', 'Антон', 'Стефания', 'Александр', 'Анастасия', 'Дмитрий'];
    last_names TEXT[] := ARRAY['Орешко', 'Юхимук', 'Дятко', 'Рубин', 'Шупенько', 'Гончар', 'Панченко', 'Шутько', 'Грицкевич', 'Кантарович', 'Дубовик', 'Гоман'];
    counter INT;
    username TEXT;
    password TEXT := 'securePassword123'; 
    email TEXT;
    phone TEXT;
    first_name TEXT;
    last_name TEXT;
    specialization TEXT;
    description TEXT;
    experience_years INT;
BEGIN
    SELECT COALESCE(MAX(TrainerId), 0) + 1 INTO counter FROM Trainers;

    FOR i IN 0..(batch_size - 1) LOOP
        username := 'trainer_' || (counter + i);
        email := 'trainer' || (counter + i) || '@mail.ru';
        phone := '37529' || LPAD((counter + i)::TEXT, 7, '0');
        first_name := first_names[(random() * (array_length(first_names, 1) - 1) + 1)::INT];
        last_name := last_names[(random() * (array_length(last_names, 1) - 1) + 1)::INT];
        specialization := 'Специализация ' || (i + 1); -- Уникальная специализация
        description := 'Описание тренера номер ' || (i + 1); -- Уникальное описание
        experience_years := (i % 10); -- Опыт от 0 до 9 лет

        -- Вызов процедуры для добавления тренера
        BEGIN
            CALL Add_trainer(
                username,          -- p_Username
                password,          -- p_Password
                'trainer',         -- p_Role
                email,             -- p_Email
                phone,             -- p_Phone
                first_name,       -- p_FirstName
                last_name,        -- p_LastName
                specialization,     -- p_Specialization
                description,        -- p_Description
                experience_years    -- p_ExperienceYears
            );

            RAISE NOTICE 'Тренер % успешно добавлен', username;

        EXCEPTION 
            WHEN OTHERS THEN
                RAISE NOTICE 'Ошибка при добавлении тренера: %, %', username, SQLERRM;
        END;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

SELECT * FROM TRAINERS
SELECT * FROM generate_trainers(10);

------------------ ГЕНЕРАЦИЯ ШАБЛОНОВ ----------------
DO $$
BEGIN
    -- Вызовы функции без указания схемы
    CALL Add_Template('Силовая тренировка', 'Силовая тренировка для укрепления всех групп мышц.', 60, 10);
	 CALL Add_Template('Кардио тренировка', 'Эта тренировка направлена на улучшение сердечно-сосудистой выносливости.', 50, 10);
	  CALL Add_Template('Йога для начинающих', 'Йога для начинающих: расслабление и растяжка.', 55, 15);
	   CALL Add_Template('Спиннинг', 'Спиннинг для улучшения кардионагрузки и сжигания калорий.', 60, 5);
	    CALL Add_Template('HIIT тренировка', 'HIIT тренировка для максимального сжигания калорий.', 45, 15);
		 CALL Add_Template( 'Кроссфит', 'Интенсивные тренировки с элементами тяжелой атлетики.', 55, 5);
		CALL Add_Template('Тренировка на выносливость', 'Комплекс упражнений для увеличения выносливости и силы, подходящий для всех уровней.', 50, 20);
   CALL Add_Template('Аэробика', 'Интенсивные аэробные упражнения для повышения сердечно-сосудистой выносливости.', 45, 5);
END $$;


----------------- ВСТАВКА ТРЕНИРОВОК -----------------
DO $$
BEGIN
    -- Вызовы функции без указания схемы
    CALL Add_Training(2, 6, 2, '2', '2024-12-24 18:30:00', 12.00);
    CALL Add_Training(2, 6, 2, '2', '2024-12-25 13:30:00', 12.00);
    CALL Add_Training(2, 6, 2, '2', '2024-12-26 18:30:00', 12.00);
    CALL Add_Training(2, 7, 2, '2', '2024-12-27 13:30:00', 10.00);
    CALL Add_Training(2, 7, 2, '2', '2024-12-28 18:30:00', 10.00);

    CALL Add_Training(1, 6, 2, '1', '2024-12-24 18:30:00', 12.00);
    CALL Add_Training(1, 6, 2, '1', '2024-12-25 13:30:00', 12.00);
    CALL Add_Training(1, 6, 2, '1', '2024-12-26 18:30:00', 12.00);
    CALL Add_Training(1, 7, 2, '1', '2024-12-27 13:30:00', 10.00);
    CALL Add_Training(1, 7, 2, '1', '2024-12-28 18:30:00', 10.00);

    CALL Add_Training(3, 5, 3, '1', '2024-12-24 12:00:00', 10.00);
    CALL Add_Training(3, 5, 3, '1', '2024-12-25 14:00:00', 10.00);
    CALL Add_Training(3, 5, 3, '1', '2024-12-26 12:00:00', 10.00);
    CALL Add_Training(3, 5, 3, '1', '2024-12-27 14:00:00', 10.00);
    CALL Add_Training(3, 5, 3, '1', '2024-12-28 12:00:00', 10.00);

    CALL Add_Training(4, 3, 1, '2', '2024-12-24 15:30:00', 14.00);
    CALL Add_Training(4, 3, 1, '2', '2024-12-25 15:30:00', 14.00);
    CALL Add_Training(4, 3, 1, '2', '2024-12-26 11:30:00', 14.00);
    CALL Add_Training(4, 4, 1, '2', '2024-12-27 11:30:00', 10.00);
    CALL Add_Training(4, 4, 1, '2', '2024-12-28 11:30:00', 10.00);

    CALL Add_Training(4, 3, 1, '2', '2024-12-28 15:30:00', 14.00);
    CALL Add_Training(4, 3, 1, '2', '2024-12-27 15:30:00', 14.00);
    CALL Add_Training(4, 3, 1, '2', '2024-12-26 12:30:00', 14.00);
    CALL Add_Training(4, 4, 1, '2', '2024-12-25 11:30:00', 10.00);
    CALL Add_Training(4, 4, 1, '2', '2024-12-24 11:30:00', 10.00);
    
    CALL Add_Training(5, 1, 2, '1', '2024-12-24 16:30:00', 12.00);
    CALL Add_Training(5, 1, 2, '1', '2024-12-25 19:30:00', 12.00);
    CALL Add_Training(5, 1, 2, '1', '2024-12-26 16:30:00', 12.00);
    CALL Add_Training(5, 2, 2, '1', '2024-12-27 19:30:00', 11.00);
    CALL Add_Training(5, 2, 2, '1', '2024-12-28 16:30:00', 11.00);

    CALL Add_Training(1, 1, 1, '1', '2024-12-24 11:30:00', 12.00);
    CALL Add_Training(1, 1, 1, '1', '2024-12-25 20:30:00', 12.00);
    CALL Add_Training(1, 1, 1, '1', '2024-12-26 21:00:00', 12.00);
    CALL Add_Training(1, 1, 1, '1', '2024-12-27 19:00:00', 12.00);
END $$;


------------------ ВСТАВКА ЗАПИСЕЙ -----------------
DO $$
BEGIN
	CALL public.Register_User_For_Training(1,1);
	CALL public.Register_User_For_Training(1,2);
	CALL public.Register_User_For_Training(1,3);
	CALL public.Register_User_For_Training(1,4);
	CALL public.Register_User_For_Training(1,5);

	CALL public.Register_User_For_Training(2,27);
	CALL public.Register_User_For_Training(2,26);
	CALL public.Register_User_For_Training(2,28);

	CALL public.Register_User_For_Training(3,6);
	CALL public.Register_User_For_Training(3,4);
	CALL public.Register_User_For_Training(3,5);

	CALL public.Register_User_For_Training(4,17);
	CALL public.Register_User_For_Training(4,18);
	CALL public.Register_User_For_Training(4,19);
	CALL public.Register_User_For_Training(4,22);
	CALL public.Register_User_For_Training(4,23);

	CALL public.Register_User_For_Training(5,32);
	CALL public.Register_User_For_Training(5,34);

	CALL public.Register_User_For_Training(6,31);
	CALL public.Register_User_For_Training(6, 33);
END $$;