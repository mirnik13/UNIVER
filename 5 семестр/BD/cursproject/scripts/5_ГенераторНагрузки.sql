BEGIN
    FOR i IN 1..100000 LOOP
        INSERT INTO products (category_id, name, description, price, material, gemstone, stock_quantity)
        VALUES (
            TRUNC(DBMS_RANDOM.VALUE(1, 6)),
            'Товар №' || i,
            'Уникальное описание товара ' || i || ' с использованием ' || CASE WHEN MOD(i,2)=0 THEN 'золота' ELSE 'серебра' END,
            ROUND(DBMS_RANDOM.VALUE(100, 50000), 2),
            CASE WHEN MOD(i, 2) = 0 THEN 'Золото' ELSE 'Серебро' END,
            CASE WHEN MOD(i, 3) = 0 THEN 'Бриллиант' ELSE 'Сапфир' END,
            10
        );
        IF MOD(i, 2000) = 0 THEN COMMIT; END IF;
    END LOOP;
    COMMIT;
END;
/