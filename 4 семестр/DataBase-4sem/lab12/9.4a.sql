use MIRON_MyBase

go


set transaction isolation level read uncommitted


begin tran 
	select * from Перевозки

	waitfor delay '00:00:10'

	select * from Перевозки


