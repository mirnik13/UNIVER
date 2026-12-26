use MIRON_MyBase


create view [Средняя цена] as
select Маршруты.Название_Маршрута, avg(Цена) as [Средняя цена]
from Маршруты inner join Перевозки
on Маршруты.ID_Маршрута=Перевозки.ID_Маршрута
group by Название_Маршрута
go

select * from [Средняя цена]

