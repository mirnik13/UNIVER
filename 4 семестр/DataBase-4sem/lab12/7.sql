--- B ---	
set transaction isolation level READ COMMITTED 
begin transaction
-------------------------- t1 --------------------
update AUDITORIUM set AUDITORIUM_CAPACITY = '35' where AUDITORIUM_NAME='301-1';	
insert AUDITORIUM values (N'1-1', N'лк', 1, N'1-0');

commit; 
-------------------------- t2 --------------------	
