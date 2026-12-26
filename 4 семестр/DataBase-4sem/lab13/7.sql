use MIRON_MyBase
set nocount on
go

-- 1. Процедура для вывода всех перевозок
create procedure printing
as 
begin
    select * from Перевозки
    return @@ROWCOUNT;
end 
go

exec printing
go

-- 2
create procedure selectRoutes
(
    @routeName varchar(50) = null,
    @count int output
)
as
begin
    select * from Маршруты
    where Название_Маршрута = @routeName;

    set @count = @@ROWCOUNT;
    
    declare @totalRoutes int = (select count(*) from Маршруты)
    return @totalRoutes;
end 
go

declare @amount int;
declare @result int;
exec @result = selectRoutes 'Москва-Казань', @amount output
print 'Найдено маршрутов: ' + cast(@amount as varchar(3));
print 'Всего маршрутов в базе: ' + cast(@result as varchar(3));
go

-- 3. Временная таблица и процедура для выборки маршрутов
create table #Маршруты
(
    Название_Маршрута varchar(50),
    Дальность int,
    Количество_Дней_В_Пути int,
    Оплата int
)
go

create procedure selectRoutesByName
(
    @routeName varchar(50)
)
as 
begin
    select * from Маршруты 
    where Название_Маршрута = @routeName
end
go

insert into #Маршруты exec selectRoutesByName 'Москва-Санкт-Петербург'
select * from #Маршруты
go

-- 4. Процедура для вставки перевозок с проверкой данных
create procedure InsertTransportation
(
    @trackingKey int,
    @departureDate date,
    @returnDate date,
    @driverId int,
    @routeId int,
    @price int
)
as 
begin
    begin try
        -- Проверка корректности данных
        if (@price <= 0) or (@departureDate > getdate()) or (@returnDate < @departureDate)
        begin 
            raiserror('Ошибка в параметрах: некорректная цена или даты', 14, 1);
        end
        
        -- Проверка существования водителя
        if not exists (select 1 from Маршрутчики where ID_Водителя = @driverId)
        begin
            raiserror('Водитель с указанным ID не существует', 14, 1);
        end
        
        -- Проверка существования маршрута
        if not exists (select 1 from Маршруты where ID_Маршрута = @routeId)
        begin
            raiserror('Маршрут с указанным ID не существует', 14, 1);
        end

        insert into Перевозки (Ключ_Отслеживания, Дата_Отправки, Дата_Возврата, ID_Водителя, ID_Маршрута, Цена)
        values (@trackingKey, @departureDate, @returnDate, @driverId, @routeId, @price)

        return 1
    end try
    begin catch
        print 'Код ошибки: ' + cast(error_number() as varchar(6));
        print 'Уровень: ' + cast(error_severity() as varchar(6));
        print 'Ошибка: ' + error_message();
        return -1;
    end catch
end
go

-- 5. Процедура для отчета по перевозкам водителя
create procedure DriverTransportationReport
(
    @driverId int = null
)
as 
begin
    begin try
        if not exists (select * from Маршрутчики where ID_Водителя = @driverId)
            raiserror('Водитель с указанным ID не существует', 14, 1);

        declare driverRoutes cursor for
        select distinct m.Название_Маршрута 
        from Перевозки p
        join Маршруты m on p.ID_Маршрута = m.ID_Маршрута
        where p.ID_Водителя = @driverId

        open driverRoutes

        declare @routesAmount int = @@CURSOR_ROWS;
        declare @routeName varchar(50), @routesList varchar(500) = '';
        
        fetch driverRoutes into @routeName;

        while @@FETCH_STATUS = 0
        begin
            set @routesList = rtrim(@routeName) + '; ' + @routesList;
            fetch driverRoutes into @routeName;
        end
        
        print 'Маршруты водителя ID ' + cast(@driverId as varchar(3)) + ': ' + @routesList;
        
        close driverRoutes
        deallocate driverRoutes

        return @routesAmount;
    end try
    begin catch
        print 'Номер ошибки: ' + cast(error_number() as varchar(6));
        print 'Уровень: ' + cast(error_severity() as varchar(6));
        print error_message();
        return -1;
    end catch
end
go

exec DriverTransportationReport 1
go

-- 6. 
create procedure InsertTransportationComplex
(
    @trackingKey int,
    @departureDate date,
    @returnDate date,
    @driverId int,
    @routeName varchar(50),
    @routeDistance int,
    @routeDays int,
    @routePayment int,
    @price int
)
as 
begin 
    begin try
       
        if (@price <= 0) or (@departureDate > getdate()) or (@returnDate < @departureDate) or
           (@routeDistance <= 0) or (@routeDays <= 0) or (@routePayment <= 0)
        begin 
            raiserror('Ошибка в параметрах: некорректные значения', 14, 1);
        end

        begin tran 
          
            if not exists (select 1 from Маршруты where Название_Маршрута = @routeName)
            begin
                declare @newRouteId int = (select isnull(max(ID_Маршрута), 0) + 1 from Маршруты)
                insert into Маршруты (ID_Маршрута, Название_Маршрута, Дальность, Количество_Дней_В_Пути, Оплата)
                values (@newRouteId, @routeName, @routeDistance, @routeDays, @routePayment)
            end
            else
            begin
                set @newRouteId = (select ID_Маршрута from Маршруты where Название_Маршрута = @routeName)
            end

           
            exec InsertTransportation @trackingKey, @departureDate, @returnDate, @driverId, @newRouteId, @price

        commit
        return 1
    end try 
    begin catch
        if @@TRANCOUNT > 0
            rollback

        print 'Номер ошибки: ' + cast(error_number() as varchar(6));
        print 'Уровень: ' + cast(error_severity() as varchar(6));
        print error_message();
        return -1;
    end catch
end 
go

-- 7
create procedure DriverStatistics
as
begin
    select 
        m.ID_Водителя,
        m.Фамилия_Водителя + ' ' + left(m.Имя_Водителя, 1) + '.' + left(m.Отчество_Водителя, 1) + '.' as Водитель,
        m.Стаж,
        count(p.Ключ_Отслеживания) as Количество_Перевозок,
        sum(p.Цена) as Общая_Стоимость,
        avg(p.Цена) as Средняя_Стоимость
    from Маршрутчики m
    left join Перевозки p on m.ID_Водителя = p.ID_Водителя
    group by m.ID_Водителя, m.Фамилия_Водителя, m.Имя_Водителя, m.Отчество_Водителя, m.Стаж
    order by Общая_Стоимость desc
end
go

exec DriverStatistics
go