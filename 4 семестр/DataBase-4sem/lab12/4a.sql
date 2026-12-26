-- A --
set transaction isolation level READ UNCOMMITTED 
begin transaction 
select @@SPID 'SID', 'insert AUDITORIUM' 'результат', * from SUBJECT where SUBJECT = 'ИГ';
																	             
select @@SPID 'SID', 'update AUDITORIUM'  'результат',  AUDITORIUM_NAME, 
AUDITORIUM_TYPE,AUDITORIUM_CAPACITY from AUDITORIUM   where  AUDITORIUM_NAME='301-1';
-------------------------- t1 ------------------
select @@SPID 'SID', 'insert AUDITORIUM' 'результат', * from SUBJECT where SUBJECT = 'ИГ';
																	             
select @@SPID 'SID', 'update AUDITORIUM'  'результат',  AUDITORIUM_NAME, 
AUDITORIUM_TYPE,AUDITORIUM_CAPACITY from AUDITORIUM   where  AUDITORIUM_NAME='301-1';
commit; 
-------------------------- t2 -----------------