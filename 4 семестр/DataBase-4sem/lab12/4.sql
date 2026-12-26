-- B --	
begin transaction 
select @@SPID 'SID';
INSERT into SUBJECT values('ÈÃ','טטטטטטטטדדדדדדדדד','ËÓ');   
update AUDITORIUM set AUDITORIUM_CAPACITY = '47' where AUDITORIUM_NAME='301-1';	
-------------------------- t1 --------------------
-------------------------- t2 --------------------

rollback;

delete SUBJECT where SUBJECT = 'ÈÃ';