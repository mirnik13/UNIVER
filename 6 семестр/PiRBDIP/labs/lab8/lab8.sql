
DROP INDEX IDX_OBJ_COST;
DROP INDEX IDX_OBJ_UPPER_SERVICE;


DROP VIEW V_ORDER_OBJECTS;


DROP TABLE OBJECT_ORDERS_TABLE;

DROP TYPE T_ORDER_OBJ FORCE;


CREATE OR REPLACE TYPE T_ORDER_OBJ AS OBJECT (
    order_id NUMBER,
    client_info VARCHAR2(100),
    service_type VARCHAR2(100),
    order_cost NUMBER,
    order_date DATE,

    CONSTRUCTOR FUNCTION T_ORDER_OBJ(p_id NUMBER, p_cost NUMBER) RETURN SELF AS RESULT,--инициализация

    MAP MEMBER FUNCTION get_cost RETURN NUMBER,

    MEMBER FUNCTION get_taxed_cost(tax_rate NUMBER) RETURN NUMBER,--живёт внутри объекта

    MEMBER PROCEDURE apply_discount(percent NUMBER)
);
/


CREATE OR REPLACE TYPE BODY T_ORDER_OBJ AS

    CONSTRUCTOR FUNCTION T_ORDER_OBJ(p_id NUMBER, p_cost NUMBER) RETURN SELF AS RESULT IS
    BEGIN
        SELF.order_id := p_id;
        SELF.order_cost := p_cost;
        SELF.order_date := SYSDATE;
        SELF.service_type := 'Standard';
        RETURN;
    END;

    MAP MEMBER FUNCTION get_cost RETURN NUMBER IS
    BEGIN
        RETURN SELF.order_cost;
    END;

    MEMBER FUNCTION get_taxed_cost(tax_rate NUMBER) RETURN NUMBER IS
    BEGIN
        RETURN SELF.order_cost * (1 + tax_rate/100);
    END;

    MEMBER PROCEDURE apply_discount(percent NUMBER) IS
    BEGIN
        SELF.order_cost := SELF.order_cost - (SELF.order_cost * percent / 100);
    END;
END;
/
CREATE TABLE OBJECT_ORDERS_TABLE OF T_ORDER_OBJ (order_id PRIMARY KEY);

INSERT INTO OBJECT_ORDERS_TABLE
SELECT T_ORDER_OBJ(o.ID, c.NAME || ' ' || c.SURNAME, o.INFO, o.COST, o.DATETIME)
FROM "ORDER" o
JOIN CLIENT c ON o.CLIENT_ID = c.ID;

COMMIT;

SELECT * FROM OBJECT_ORDERS_TABLE;



--------------------
CREATE INDEX IDX_OBJ_COST ON OBJECT_ORDERS_TABLE(order_cost);


CREATE INDEX IDX_OBJ_UPPER_SERVICE ON OBJECT_ORDERS_TABLE(UPPER(service_type));


SELECT /*+ INDEX (OBJECT_ORDERS_TABLE IDX_OBJ_COST)*/ *
FROM OBJECT_ORDERS_TABLE 
WHERE order_cost > 400;

SELECT order_id, service_type, order_cost
FROM OBJECT_ORDERS_TABLE 
WHERE UPPER(service_type) = 'STANDARD';
/