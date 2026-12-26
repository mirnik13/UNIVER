SELECT * FROM ExternalDB_Lab.dbo.Контрагенты
UPDATE ExternalDB_Lab.dbo.Контрагенты SET Наименование = N'ООО "Ромашка (из SQL)"', ДатаИзменения = GETDATE() WHERE Код = '000001';
INSERT INTO ExternalDB_Lab.dbo.Контрагенты (Код, Наименование, ИНН, КПП, ЮрАдрес)
VALUES ('000005', N'ООО "Новый контрагент"', '7709998877', '770901001', N'г. Минск, ул. Мира, 15');
DELETE FROM ExternalDB_Lab.dbo.Контрагенты
WHERE Код = '000005';