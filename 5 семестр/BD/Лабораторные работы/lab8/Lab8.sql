--1task


    begin
        null;
    end;
    
    
--2task
--при входе sqlplusSET SERVEROUTPUT ON
--sql+sqldev

    begin
        dbms_output.put_line('Hello, World!');
    end;

--3task

declare 
    x number(3) := 3;
    y number(3) := 0;
    z number(10,2);
begin
    dbms_output.put_line('x = ' ||x||
                        ', y = '||y||
                        ', z = '||z);
    z :=x/y;
    dbms_output.put_line('z = '||z); 
        
    exception
        when others
        then dbms_output.put_line('error: code='||sqlcode||' message: '||sqlerrm); 
end;

--4task


declare 
    x number(3) := 3;
    y number(3) := 0;
    z number(10,2);
begin
    dbms_output.put_line('x = ' ||x||
                        ', y = '||y||
                        ', z = '||z);
    begin
    z :=x/y;
    dbms_output.put_line('inner z = '||z); 
        
    exception
        when others
        then dbms_output.put_line('error: code='||sqlcode||' message: '||sqlerrm); 
    end;
    dbms_output.put_line('outer z = '||z); 
end;

--warnings


select * from v$parameter where name = 'plsql_warnings';
--ALTER SESSION SET PLSQL_WARNINGS = 'ENABLE:ALL';


--спецсимволы
select keyword from v$reserved_words where length = 1 and keyword != 'A';



--ключевые слова
select keyword from v$reserved_words where length > 1  order by keyword;


--все параметры, связанные с pl sql
select * from v$parameter where name like '%plsql%';

--sqplus show parameter plsql;



--10иницализация целых 

declare 
    x number := 5;
    y number := 10;
    begin
        dbms_output.put_line(x);
        dbms_output.put_line(y);    
    end;

--11арифметические операции

declare 
    x number := 10;
    y number := 10;
    begin

        dbms_output.put_line(x+y);
        dbms_output.put_line(x-y);    
        dbms_output.put_line(x*y);
        dbms_output.put_line(x/y);
        dbms_output.put_line(x mod y);
    end;


--12намбер с фикс точкой

declare 
    x number := 13.13;
    y number(10,1) := 13.13;
    begin
        dbms_output.put_line(x);
        dbms_output.put_line(y);
    end;

--13отриц масштабом

declare 
    x number(10,-2) := 137474.123;
    y number(10,-3) := 484.123;
    begin
        dbms_output.put_line(x);
        dbms_output.put_line(y);
    end;


--14 32 


declare 
    x binary_float := 12345.12345;
    begin
        dbms_output.put_line(x);
    
    end;

--15 64 


declare 
    x binary_double := 12345.12345;
    begin
        dbms_output.put_line(x);
    
    end;

--16 E

DECLARE
    x NUMBER := 12345.1234567E+10;  
BEGIN
    DBMS_OUTPUT.PUT_LINE('x = ' || x); 
END;

--17 boolean

declare
  x boolean := false;/////////////////////////////////////
begin
  if x then
   dbms_output.put_line('nice');
   ELSE
   dbms_output.put_line('foo');
    end if;
end;


--18 const

DECLARE
  oracled CONSTANT VARCHAR2(20) := 'Oracle';
  pi CONSTANT NUMBER := 3.14159;
BEGIN
  DBMS_OUTPUT.PUT_LINE(oracled || ' ' || pi);
END;

--19 type

declare
    x number (10, 3):= 123.123;
    y x%type := 123.121456;
    begin
        dbms_output.put_line(x);
        dbms_output.put_line(y);
    end;

--20 rowtype

declare 
    x pharmacy%rowtype;
    begin
        x.DRUG_ID := 3;
        x.DRUG_NAME := 'Ибупрофен';
        dbms_output.put_line(x.DRUG_ID||' это '||x.DRUG_NAME);
    end;
 
    

--22 if

declare
    x number := 1;
    begin
    if x = 1 then
        dbms_output.put_line(x);
    elsif x = 2 then 
        dbms_output.put_line(x);
    else
        dbms_output.put_line(x);
    end if;
    end;
    
--23 case

declare
    x number := 1;
    begin
    case x
        when 1 then
          dbms_output.put_line(x);
       when 2 then
            dbms_output.put_line(x);
        else
            dbms_output.put_line(x);
    end case;
    end;

    
--24 loop

declare 
    x number := 1;
    begin
        loop
            dbms_output.put_line(x);
            x:=x+1;
            exit when x > 10;
        end loop;
    end;
    
--25 while

declare 
    x number := 1;
    begin
        while x <=10 loop
            dbms_output.put_line(x);
            x:=x+1;
        end loop;
    end;

--26 for
begin
    for i in 1..10 loop
        dbms_output.put_line( i);
    end loop;
end;
