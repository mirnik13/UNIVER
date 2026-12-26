use MIRON_MyBase;


create table Перевозки(
Ключ_Отслеживания int primary key,
Дата_Отправки date not null check (Дата_Отправки <= GETDATE()),
Дата_Возврата date not null check (Дата_Возврата <= GETDATE()),
ID_Водителя int not null ,
ID_Маршрута int not null ,
) 
