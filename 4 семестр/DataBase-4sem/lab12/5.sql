--- B ---	
begin transaction 	
-------------------------- t1 --------------------
update AUDITORIUM set AUDITORIUM_CAPACITY = '33' where AUDITORIUM_NAME='301-1';	

commit; 
-------------------------- t2 --------------------	
