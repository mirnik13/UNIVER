DROP TABLE service_catalog CASCADE CONSTRAINTS;
DROP TYPE t_service_nested_tab FORCE;
DROP TYPE t_service_obj FORCE;
DROP TYPE t_order_nested_tab FORCE;
DROP TYPE t_order_obj FORCE;

CREATE OR REPLACE TYPE t_order_obj AS OBJECT (
    v_id NUMBER,
    v_cost NUMBER,
    v_dest VARCHAR2(200)
);
/

CREATE OR REPLACE TYPE t_order_nested_tab AS TABLE OF t_order_obj;--тип коллекция
/

CREATE OR REPLACE TYPE t_service_obj AS OBJECT (
    service_name VARCHAR2(100),
    orders_list t_order_nested_tab
);
/

CREATE OR REPLACE TYPE t_service_nested_tab AS TABLE OF t_service_obj;
/


CREATE TABLE service_catalog OF t_service_obj
NESTED TABLE orders_list STORE AS tab_orders_store;--физическое хранение
/



DECLARE
    v_temp_orders t_order_nested_tab;
BEGIN
    v_temp_orders := t_order_nested_tab();
    
    FOR r IN (SELECT ID, COST, NVL(DESTINATION, 'Не указано') as DST 
              FROM "ORDER" 
              WHERE INFO = 'Standard') 
    LOOP
        v_temp_orders.EXTEND;---------------
        v_temp_orders(v_temp_orders.LAST) := t_order_obj(r.ID, r.COST, r.DST);
    END LOOP;

    INSERT INTO service_catalog VALUES (t_service_obj('Standard', v_temp_orders));
    
    INSERT INTO service_catalog VALUES (t_service_obj('Economy', t_order_nested_tab()));

    DBMS_OUTPUT.PUT_LINE('--- Задание 2.b ---');
    FOR r IN (SELECT service_name FROM service_catalog WHERE service_name = 'Standard') LOOP
        DBMS_OUTPUT.PUT_LINE('Услуга ' || r.service_name || ' существует в коллекции.');
    END LOOP;

    DBMS_OUTPUT.PUT_LINE('--- Задание 2.c ---');
    FOR r IN (SELECT service_name FROM service_catalog s WHERE s.orders_list IS EMPTY) LOOP
        DBMS_OUTPUT.PUT_LINE('Найдена пустая услуга: ' || r.service_name);
    END LOOP;
\
    DECLARE
        TYPE t_bulk_ids IS TABLE OF NUMBER;
        v_ids t_bulk_ids;
    BEGIN

        SELECT ID BULK COLLECT INTO v_ids FROM "ORDER";
        

        FORALL i IN 1..v_ids.COUNT
            UPDATE "ORDER" SET COST = COST + 10 WHERE ID = v_ids(i);
            
        DBMS_OUTPUT.PUT_LINE('BULK операция: обновлено ' || SQL%ROWCOUNT || ' строк.');
    END;

    COMMIT;
END;
/