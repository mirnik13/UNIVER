use UNIVER
set nocount on
if exists( select * from SYS.objects where OBJECT_ID = object_id (N'DBO.X'))
drop table X;

declare @c int, @flag char = 'c';
SET IMPLICIT_TRANSACTIONS ON
Create table X(K int);
Insert X values (1), (2), (3);
set @c = (select count(*) from X);
print 'количество строк в таблице X:' + cast (@c as varchar(2));
if @flag = 'c' commit;
else rollback ;
SET IMPLICIT_TRANSACTIONS OFF

if exists (select * from SYS.objects where OBJECT_ID = object_id(N'DBO.X'))
print 'таблица Х есть';
else print 'таблицы Х нет';

select * from X;