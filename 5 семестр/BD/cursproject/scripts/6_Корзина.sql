CREATE OR REPLACE PACKAGE pkg_jewelry_shop AS

    PROCEDURE register_user(p_username IN VARCHAR2, p_password IN VARCHAR2, p_fullname IN VARCHAR2, p_email IN VARCHAR2);
    PROCEDURE add_product(p_cat_id IN NUMBER, p_name IN VARCHAR2, p_desc IN VARCHAR2, p_price IN NUMBER, p_material IN VARCHAR2, p_gem IN VARCHAR2);
    FUNCTION export_products_json RETURN CLOB;
    PROCEDURE import_products_json(p_json_clob IN CLOB);


    
    -- Добавить товар в корзину
    PROCEDURE add_to_cart(p_username IN VARCHAR2, p_product_id IN NUMBER, p_qty IN NUMBER);
    
    -- Удалить товар из корзины
    PROCEDURE remove_from_cart(p_cart_id IN NUMBER);
    
    -- ОПЛАТИТЬ (Перенос из Корзины в Заказы)
    PROCEDURE checkout(p_username IN VARCHAR2);

END pkg_jewelry_shop;
/

CREATE OR REPLACE PACKAGE BODY pkg_jewelry_shop AS

    PROCEDURE register_user(p_username IN VARCHAR2, p_password IN VARCHAR2, p_fullname IN VARCHAR2, p_email IN VARCHAR2) IS
    BEGIN
        INSERT INTO users (username, password_hash, full_name, email, role_id)
        VALUES (p_username, p_password, p_fullname, p_email, 2);
        COMMIT;
    END;

    PROCEDURE add_product(p_cat_id IN NUMBER, p_name IN VARCHAR2, p_desc IN VARCHAR2, p_price IN NUMBER, p_material IN VARCHAR2, p_gem IN VARCHAR2) IS
    BEGIN
        INSERT INTO products (category_id, name, description, price, material, gemstone, stock_quantity)
        VALUES (p_cat_id, p_name, p_desc, p_price, p_material, p_gem, 10);
        COMMIT;
    END;

    FUNCTION export_products_json RETURN CLOB IS
        v_clob CLOB;
    BEGIN
        SELECT JSON_ARRAYAGG(JSON_OBJECT('name' VALUE name, 'price' VALUE price) RETURNING CLOB) INTO v_clob FROM products;
        RETURN v_clob;
    END;

    PROCEDURE import_products_json(p_json_clob IN CLOB) IS
    BEGIN
        INSERT INTO products (category_id, name, description, price, material, gemstone)
        SELECT 1, jt.name, jt.desc_prod, jt.price, 'Imported', 'Unknown'
        FROM JSON_TABLE(p_json_clob, '$[*]' COLUMNS (name VARCHAR2(200) PATH '$.name', desc_prod VARCHAR2(4000) PATH '$.desc', price NUMBER PATH '$.price')) jt;
        COMMIT;
    END;



    PROCEDURE add_to_cart(p_username IN VARCHAR2, p_product_id IN NUMBER, p_qty IN NUMBER) IS
        v_count NUMBER;
    BEGIN
        -- Проверяем, есть ли уже такой товар в корзине у этого юзера
        SELECT count(*) INTO v_count FROM cart 
        WHERE UPPER(user_name) = UPPER(p_username) AND product_id = p_product_id;

        IF v_count > 0 THEN
            -- Если есть - увеличиваем количество
            UPDATE cart SET quantity = quantity + p_qty 
            WHERE UPPER(user_name) = UPPER(p_username) AND product_id = p_product_id;
        ELSE
            -- Если нет - добавляем новый
            INSERT INTO cart (user_name, product_id, quantity)
            VALUES (UPPER(p_username), p_product_id, p_qty);
        END IF;
        COMMIT;
    END;

    PROCEDURE remove_from_cart(p_cart_id IN NUMBER) IS
    BEGIN
        DELETE FROM cart WHERE cart_id = p_cart_id;
        COMMIT;
    END;

    PROCEDURE checkout(p_username IN VARCHAR2) IS
        v_user_id NUMBER;
        v_order_id NUMBER;
        v_total_price NUMBER := 0;
    BEGIN
        -- 1. Находим ID пользователя 
        BEGIN
            SELECT user_id INTO v_user_id FROM users WHERE UPPER(username) = UPPER(p_username);
        EXCEPTION WHEN NO_DATA_FOUND THEN
            RAISE_APPLICATION_ERROR(-20001, 'Ошибка: Пользователь '||p_username||' не найден в базе данных! Зарегистрируйтесь.');
        END;

        -- 2. Создаем "Шапку" заказа
        INSERT INTO orders (user_id, status, total_amount)
        VALUES (v_user_id, 'COMPLETED', 0) -- Сразу Completed для статистики
        RETURNING order_id INTO v_order_id;

        -- 3. Переносим товары из CART в ORDER_ITEMS
        FOR item IN (
            SELECT c.product_id, c.quantity, p.price
            FROM cart c
            JOIN products p ON c.product_id = p.product_id
            WHERE UPPER(c.user_name) = UPPER(p_username)
        ) LOOP
            INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase)
            VALUES (v_order_id, item.product_id, item.quantity, item.price);
            
            v_total_price := v_total_price + (item.price * item.quantity);
        END LOOP;

        -- 4. Обновляем итоговую сумму заказа
        UPDATE orders SET total_amount = v_total_price WHERE order_id = v_order_id;

        -- 5. Очищаем корзину
        DELETE FROM cart WHERE UPPER(user_name) = UPPER(p_username);
        
        COMMIT;
    END;

END pkg_jewelry_shop;
/