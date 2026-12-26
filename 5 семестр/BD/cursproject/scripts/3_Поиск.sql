BEGIN
    -- 1. Удаляем старый индекс, если он есть
    BEGIN
        EXECUTE IMMEDIATE 'DROP INDEX idx_product_desc_search';
    EXCEPTION WHEN OTHERS THEN NULL;
    END;

    -- 2. Удаляем старые настройки 
    BEGIN
        CTX_DDL.DROP_PREFERENCE('jewel_datastore');
    EXCEPTION WHEN OTHERS THEN NULL;
    END;

    -- 3. Создаем "Хранилище данных" (Datastore)
    CTX_DDL.CREATE_PREFERENCE('jewel_datastore', 'MULTI_COLUMN_DATASTORE');
    
    -- 4. Перечисляем колонки через запятую
    CTX_DDL.SET_ATTRIBUTE('jewel_datastore', 'COLUMNS', 'name, description, material, gemstone');
END;
/

-- 5. Создаем индекс заново
CREATE INDEX idx_product_desc_search ON products(description) 
INDEXTYPE IS CTXSYS.CONTEXT 
PARAMETERS ('DATASTORE jewel_datastore LEXER jewel_lexer SYNC (ON COMMIT)');