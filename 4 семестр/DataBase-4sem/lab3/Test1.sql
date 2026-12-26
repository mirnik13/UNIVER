create database Mir
alter database Mir add filegroup G1

(name=N'Mir_mdf ',
filename= N'E:/Mir_mdf.mdf',
size= 1024kb, maxsize=unlimited, filegrowth = 1024kb)

create table Товары(
Id int primary key,
Name nvarchar(50) unique not null,
Amount int  default(10),

)

insert into Товары(Id,Name, Amount)
values
( 1 , 'Яблоки',10),
(2 , 'Груши', 5),
(3 , 'Бананы', 15)

update Товары set Amount = Amount+10 where id = 2
delete from Товары  where id= '2' 
alter  table Test drop column Test1

