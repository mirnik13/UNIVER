-- A ---
set transaction isolation level REPEATABLE READ
begin transaction 

select count(*) from AUDITORIUM where AUDITORIUM_CAPACITY = '34';
-------------------------- t1 ------------------ 
-------------------------- t2 -----------------
select @@SPID 'SID', 'update AUDITORIUM'  'действие',  AUDITORIUM_NAME, 
       AUDITORIUM_TYPE,AUDITORIUM_CAPACITY from AUDITORIUM   where  AUDITORIUM_NAME='301-1';
commit; 