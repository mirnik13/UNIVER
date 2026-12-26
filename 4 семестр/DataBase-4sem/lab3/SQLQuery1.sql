alter database MIRON_MyBase add filegroup G1;
alter database MIRON_MyBase add file

(name = N'MIRON_MyBase_mdf', 
filename=N'E:\Универ\4 семестр\DataBase-4sem\lab3\MIRON_MyBase_mdf.mdf',
size=10240Kb, maxsize=UNLIMITED, filegrowth=1024kb) to filegroup G1;
alter database MIRON_MyBase modify filegroup G1 default;
alter database MIRON_MyBase add file
(name=N'MIRON_MyBase_log1', filename=N'E:\Универ\4 семестр\DataBase-4sem\lab3\MIRON_MyBase_log.ldf',
size=10240Kb, maxsize=2048Gb, filegrowth=10%)

