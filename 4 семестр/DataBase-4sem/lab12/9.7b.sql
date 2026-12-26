use MIRON_MyBase

go


begin tran 


				update Перевозки set Перевозки.Цена = '10000' where Перевозки.Цена = '52000';

			
			insert into  Перевозки
			values (116,'2024.03.21', '2024.03.22', 1, 1, 10001 );


	commit


	waitfor delay '00:00:10'

	go
	update Перевозки set Цена = '52000' where Перевозки.ID_Маршрута = '1';
	delete Перевозки where Перевозки.ID_Маршрута = '1'

