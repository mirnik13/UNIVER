------------ ИМПОРТ

CREATE OR REPLACE FUNCTION import_users_from_json(file_path TEXT)
RETURNS VOID LANGUAGE plpgsql AS $$
DECLARE
    json_data JSONB;
    v_UserID INT;
    v_UserKey VARCHAR(100);
    item JSONB;  -- Объявляем переменную типа JSONB для элемента массива
BEGIN
    -- Чтение JSON-файла
    BEGIN
        json_data := pg_read_file(file_path)::jsonb;
    EXCEPTION WHEN OTHERS THEN
        RAISE EXCEPTION 'Ошибка чтения файла: %', SQLERRM;
    END;

    -- Вставка пользователей и добавление записей в Hub_Users
    FOR item IN SELECT * FROM jsonb_array_elements(json_data) LOOP
        BEGIN
            -- Вставка пользователя в таблицу Users
            INSERT INTO Users (Username, PasswordHash, Role, Email, Phone, FirstName, LastName)
            VALUES (
                item->>'Username', 
                item->>'PasswordHash', 
                item->>'Role', 
                item->>'Email', 
                item->>'Phone', 
                item->>'FirstName', 
                item->>'LastName'
            )
            RETURNING UserID INTO v_UserID;

            -- Генерация ключа пользователя
            v_UserKey := 'uuid-' || gen_random_uuid(); 

            -- Вставка в таблицу Hub_Users
            INSERT INTO Hub_Users (UserID, UserKey)
            VALUES (v_UserID, v_UserKey);

            RAISE NOTICE 'Пользователь % успешно зарегистрирован и добавлен в хаб', item->>'Username';

        EXCEPTION WHEN OTHERS THEN
            RAISE NOTICE 'Ошибка при вставке пользователя: %, %', item->>'Username', SQLERRM;
        END;
    END LOOP;
END;
$$;

-- Пример вызова:
SELECT import_users_from_json('D:\5_SEM_LABS\cource_project\data.json');
select * from Users;
select * from Hub_Users;

-------- ЭКСПОРТ ---------------

CREATE OR REPLACE FUNCTION export_users_to_json(file_path TEXT)
RETURNS VOID 
SECURITY DEFINER
AS $$
DECLARE
    users_json JSONB;
BEGIN
    SELECT JSONB_AGG(
            JSONB_BUILD_OBJECT(
                'UserID', UserID,
                'Username', Username,
                'PasswordHash', PasswordHash,
                'Role', Role,
                'Email', Email,
                'Phone', Phone,
                'FirstName', FirstName,
                'LastName', LastName,
                'CreatedAt', CreatedAt
            )
        ) INTO users_json
    FROM Users;

    EXECUTE format(
        'COPY (SELECT %L) TO %L',
        users_json, file_path
    );
END;
$$ LANGUAGE plpgsql;

-- Пример вызова:

SELECT export_users_to_json('D:\5_SEM_LABS\cource_project\data.json');

