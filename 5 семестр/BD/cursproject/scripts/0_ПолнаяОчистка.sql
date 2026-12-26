BEGIN
    -- Удаляем все НЕсистемные объекты
    FOR obj IN (SELECT object_name, object_type 
                FROM user_objects 
                WHERE object_name NOT LIKE '%$%'
                  AND object_name NOT LIKE 'BIN$%'
                  AND object_name NOT LIKE 'ISEQ$$_%'
                  AND object_name NOT LIKE 'MVIEW$_%'
                  AND object_name NOT LIKE 'DR$%') LOOP
        BEGIN
            IF obj.object_type = 'TABLE' THEN
                EXECUTE IMMEDIATE 'DROP TABLE ' || obj.object_name || ' CASCADE CONSTRAINTS PURGE';
            ELSIF obj.object_type = 'INDEX' THEN
                BEGIN
                    EXECUTE IMMEDIATE 'DROP INDEX ' || obj.object_name || ' FORCE';
                EXCEPTION WHEN OTHERS THEN
                    EXECUTE IMMEDIATE 'DROP INDEX ' || obj.object_name;
                END;
            ELSIF obj.object_type = 'SEQUENCE' THEN
                EXECUTE IMMEDIATE 'DROP SEQUENCE ' || obj.object_name;
            ELSIF obj.object_type = 'PACKAGE' THEN
                EXECUTE IMMEDIATE 'DROP PACKAGE ' || obj.object_name;
            ELSIF obj.object_type = 'PACKAGE BODY' THEN
                NULL; -- Тело пакета удалится вместе с пакетом
            END IF;
        EXCEPTION WHEN OTHERS THEN 
            DBMS_OUTPUT.PUT_LINE('Ошибка при удалении ' || obj.object_type || ' ' || obj.object_name || ': ' || SQLERRM);
        END;
    END LOOP;
    
    DBMS_OUTPUT.PUT_LINE('Очистка завершена');
END;
/