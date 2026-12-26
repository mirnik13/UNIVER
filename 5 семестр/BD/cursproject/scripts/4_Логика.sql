CREATE OR REPLACE PACKAGE pkg_jewelry_shop AS
    -- Регистрация
    PROCEDURE register_user(p_username IN VARCHAR2, p_password IN VARCHAR2, p_fullname IN VARCHAR2, p_email IN VARCHAR2);
    
    -- Управление товарами
    PROCEDURE add_product(p_cat_id IN NUMBER, p_name IN VARCHAR2, p_desc IN VARCHAR2, p_price IN NUMBER, p_material IN VARCHAR2, p_gem IN VARCHAR2);
    PROCEDURE delete_product(p_prod_id IN NUMBER);
    
    -- Заказы
    PROCEDURE create_order(p_user_id IN NUMBER, p_order_id OUT NUMBER);
    PROCEDURE add_item_to_order(p_order_id IN NUMBER, p_product_id IN NUMBER, p_qty IN NUMBER);

    -- JSON Импорт/Экспорт
    FUNCTION export_products_json RETURN CLOB;
    PROCEDURE import_products_json(p_json_clob IN CLOB);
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

    PROCEDURE delete_product(p_prod_id IN NUMBER) IS
    BEGIN
        DELETE FROM products WHERE product_id = p_prod_id;
        COMMIT;
    END;

    PROCEDURE create_order(p_user_id IN NUMBER, p_order_id OUT NUMBER) IS
    BEGIN
        INSERT INTO orders (user_id, status, total_amount) VALUES (p_user_id, 'NEW', 0) RETURNING order_id INTO p_order_id;
    END;

    PROCEDURE add_item_to_order(p_order_id IN NUMBER, p_product_id IN NUMBER, p_qty IN NUMBER) IS
        v_price NUMBER;
    BEGIN
        SELECT price INTO v_price FROM products WHERE product_id = p_product_id;
        INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase) VALUES (p_order_id, p_product_id, p_qty, v_price);
        UPDATE orders SET total_amount = total_amount + (v_price * p_qty) WHERE order_id = p_order_id;
        COMMIT;
    END;

    FUNCTION export_products_json RETURN CLOB IS
        v_clob CLOB;
    BEGIN
        SELECT JSON_ARRAYAGG(JSON_OBJECT('name' VALUE name, 'price' VALUE price, 'desc' VALUE description) RETURNING CLOB) INTO v_clob FROM products;
        RETURN v_clob;
    END;

    PROCEDURE import_products_json(p_json_clob IN CLOB) IS
    BEGIN
        INSERT INTO products (category_id, name, description, price, material, gemstone)
        SELECT 1, jt.name, jt.desc_prod, jt.price, 'Imported', 'Unknown'
        FROM JSON_TABLE(p_json_clob, '$[*]' COLUMNS (name VARCHAR2(200) PATH '$.name', desc_prod VARCHAR2(4000) PATH '$.desc', price NUMBER PATH '$.price')) jt;
        COMMIT;
    END;
END pkg_jewelry_shop;
/