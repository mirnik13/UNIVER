-- Открытие PDB (если требуется)

---------------------------------------------
--U1_MNV_PDB
alter pluggable database MNV_PDB open;

set serveroutput on;

-- 1. Создание таблицы
create table PHARMACY (
    drug_id number primary key,
    drug_name varchar2(100) not null,
    price number(10, 2) default 0 check (price >= 0)
);

-- 2. Заполнение (10 строк)
begin
    insert into PHARMACY (drug_id, drug_name, price) values (1, 'Aspirin', 10.5);
    insert into PHARMACY (drug_id, drug_name, price) values (2, 'Paracetamol', 5.2);
    insert into PHARMACY (drug_id, drug_name, price) values (3, 'Ibuprofen', 15.0);
    insert into PHARMACY (drug_id, drug_name, price) values (4, 'Citramon', 3.0);
    insert into PHARMACY (drug_id, drug_name, price) values (5, 'Analgin', 4.5);
    insert into PHARMACY (drug_id, drug_name, price) values (6, 'No-spa', 20.0);
    insert into PHARMACY (drug_id, drug_name, price) values (7, 'Amoxicillin', 50.0);
    insert into PHARMACY (drug_id, drug_name, price) values (8, 'Validol', 2.5);
    insert into PHARMACY (drug_id, drug_name, price) values (9, 'Levomekol', 12.0);
    insert into PHARMACY (drug_id, drug_name, price) values (10, 'Activated Charcoal', 1.0);
    commit;
end;
/

select * from PHARMACY;

--бефор триггер уровня оператора
create or replace trigger OPERATOR_BEFORE_ALL
before insert or update or delete on PHARMACY
begin
    if inserting then 
        dbms_output.put_line('INSERTING: триггер OPERATOR_BEFORE_ALL');
    elsif updating then
        dbms_output.put_line('UPDATING: триггер OPERATOR_BEFORE_ALL');
    elsif deleting then 
        dbms_output.put_line('DELETING: триггер OPERATOR_BEFORE_ALL');
    end if;
end;
/
--бефор триггер уровня строки
create or replace trigger ROW_BEFORE_ALL
before insert or update or delete on PHARMACY
for each row
begin
    if inserting then 
        dbms_output.put_line('INSERTING: триггер ROW_BEFORE_ALL');
    elsif updating then
        dbms_output.put_line('UPDATING: триггер ROW_BEFORE_ALL');
    elsif deleting then 
        dbms_output.put_line('DELETING: триггер ROW_BEFORE_ALL');
    end if;
end;
/

--афтер триггер уровня оператора
create or replace trigger OPERATOR_AFTER_ALL
after insert or update or delete on PHARMACY
begin
    dbms_output.put_line('Триггер OPERATOR_AFTER_ALL сработал');
end;

--афтер триггер уровня строки
create or replace trigger ROW_AFTER_ALL
after insert or update or delete on PHARMACY
for each row
begin
    if inserting then 
        dbms_output.put_line('INSERTING: триггер ROW_AFTER_ALL');
    elsif updating then
        dbms_output.put_line('UPDATING: триггер ROW_AFTER_ALL');
    elsif deleting then 
        dbms_output.put_line('DELETING: триггер ROW_AFTER_ALL');
    end if;
end;
-- 9. Создание таблицы аудита
create table AUDIT_LOG (
    operationDate Date,
    operationType varchar2(10),
    triggerName varchar2(50),
    Data varchar2(200)
);

-- 10. Модификация триггеров для записи в AUDIT_LOG


CREATE OR REPLACE TRIGGER OPERATOR_BEFORE_ALL
BEFORE INSERT OR UPDATE OR DELETE ON PHARMACY
DECLARE
    v_op VARCHAR2(10);
BEGIN
    IF INSERTING THEN v_op := 'INSERT';
    ELSIF UPDATING THEN v_op := 'UPDATE';
    ELSIF DELETING THEN v_op := 'DELETE';
    END IF;

    DBMS_OUTPUT.PUT_LINE('Сработал: OPERATOR_BEFORE_ALL');
    INSERT INTO AUDIT_LOG (operationDate, operationType, triggerName, Data)
    VALUES (SYSDATE, v_op, 'OPERATOR_BEFORE_ALL', 'Начало операции оператора');
END;
/

-- 10.2. BEFORE ROW (Уровень строки - ДО)
CREATE OR REPLACE TRIGGER ROW_BEFORE_ALL
BEFORE INSERT OR UPDATE OR DELETE ON PHARMACY
FOR EACH ROW
DECLARE
    v_op VARCHAR2(10);
    v_data VARCHAR2(200);
BEGIN
    IF INSERTING THEN 
        v_op := 'INSERT';
        v_data := 'NEW: ID=' || :NEW.drug_id || ', Name=' || :NEW.drug_name;
    ELSIF UPDATING THEN
        v_op := 'UPDATE';
        v_data := 'OLD ID='||:OLD.drug_id||' -> NEW ID='||:NEW.drug_id;
    ELSIF DELETING THEN 
        v_op := 'DELETE';
        v_data := 'OLD: ID=' || :OLD.drug_id || ', Name=' || :OLD.drug_name;
    END IF;
    
    DBMS_OUTPUT.PUT_LINE('Сработал: ROW_BEFORE_ALL');
    INSERT INTO AUDIT_LOG (operationDate, operationType, triggerName, Data)
    VALUES (SYSDATE, v_op, 'ROW_BEFORE_ALL', v_data);
END;
/

-- 10.3. AFTER ROW (Уровень строки - ПОСЛЕ)
CREATE OR REPLACE TRIGGER ROW_AFTER_ALL
AFTER INSERT OR UPDATE OR DELETE ON PHARMACY
FOR EACH ROW
DECLARE
    v_op VARCHAR2(10);
    v_data VARCHAR2(200);
BEGIN
    IF INSERTING THEN 
        v_op := 'INSERT';
        v_data := 'ID=' || :NEW.drug_id || ' успешно добавлен';
    ELSIF UPDATING THEN
        v_op := 'UPDATE';
        v_data := 'ID=' || :NEW.drug_id || ' успешно изменен';
    ELSIF DELETING THEN 
        v_op := 'DELETE';
        v_data := 'ID=' || :OLD.drug_id || ' успешно удален';
    END IF;

    DBMS_OUTPUT.PUT_LINE('Сработал: ROW_AFTER_ALL');
    INSERT INTO AUDIT_LOG (operationDate, operationType, triggerName, Data)
    VALUES (SYSDATE, v_op, 'ROW_AFTER_ALL', v_data);
END;
/

-- 10.4. AFTER STATEMENT (Уровень оператора - ПОСЛЕ)
CREATE OR REPLACE TRIGGER OPERATOR_AFTER_ALL
AFTER INSERT OR UPDATE OR DELETE ON PHARMACY
DECLARE
    v_op VARCHAR2(10);
BEGIN
    IF INSERTING THEN v_op := 'INSERT';
    ELSIF UPDATING THEN v_op := 'UPDATE';
    ELSIF DELETING THEN v_op := 'DELETE';
    END IF;

    DBMS_OUTPUT.PUT_LINE('Сработал: OPERATOR_AFTER_ALL');
    INSERT INTO AUDIT_LOG (operationDate, operationType, triggerName, Data)
    VALUES (SYSDATE, v_op, 'OPERATOR_AFTER_ALL', 'Конец операции оператора');
END;
/
UPDATE PHARMACY SET price = price + 5 WHERE drug_id = 1;

-- Попытка вставить drug_id, который уже есть (1)
insert into PHARMACY (drug_id, drug_name, price) values (1, 'Duplicate Drug', 99);


SELECT * FROM AUDIT_LOG;


create or replace trigger TR_PREVENT_DROP_PHARMACY
before drop on schema
begin
    if (ORA_DICT_OBJ_NAME = 'PHARMACY') then
        raise_application_error(-20000, 'Удаление таблицы PHARMACY запрещено триггером!');
    end if;
end;
/

-- Проверка:
-- drop table PHARMACY; 
drop table AUDIT_LOG;

-- Теперь проверьте статус в SQL Developer:



flashback table AUDIT_LOG to before drop;
-- ALTER TRIGGER ROW_BEFORE_ALL COMPILE;

create or replace view vPHARMACY as
select drug_id, drug_name, price from PHARMACY;

create or replace trigger TR_INSTEAD_OF_PHARM
instead of insert on vPHARMACY
for each row
begin
    dbms_output.put_line('Сработал INSTEAD OF триггер');

    insert into PHARMACY (drug_id, drug_name, price) 
    values (:new.drug_id, :new.drug_name, :new.price);
end;
/

-- Проверка
insert into vPHARMACY values (11, 'Antibiotic', 100);

update PHARMACY set price = price + 1 where drug_id = 1;