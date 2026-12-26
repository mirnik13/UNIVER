use UNIVER

select PULPIT.PULPIT_NAME, FACULTY.FACULTY
from PULPIT,FACULTY
where FACULTY.FACULTY=PULPIT.FACULTY
and FACULTY.FACULTY in (select PROFESSION.FACULTY from PROFESSION
where (PROFESSION_NAME like 'технология'or PROFESSION_NAME like 'технологии' ))


select PULPIT.PULPIT_NAME, FACULTY.FACULTY
from PULPIT inner join FACULTY
on FACULTY.FACULTY=PULPIT.FACULTY
and FACULTY.FACULTY in (select PROFESSION.FACULTY from PROFESSION
where (PROFESSION_NAME like 'технология'or PROFESSION_NAME like 'технологии' ))


select PULPIT.PULPIT_NAME, FACULTY.FACULTY
from PULPIT inner join FACULTY
on FACULTY.FACULTY=PULPIT.FACULTY
inner join PROFESSION
on FACULTY.FACULTY=PROFESSION.FACULTY
where (PROFESSION_NAME like 'технология'or PROFESSION_NAME like 'технологии' )

select AUDITORIUM, AUDITORIUM_CAPACITY
from AUDITORIUM a
where AUDITORIUM_CAPACITY =(select top(1)AUDITORIUM_CAPACITY FROM AUDITORIUM aa 
where aa.AUDITORIUM_TYPE=a.AUDITORIUM_TYPE order by AUDITORIUM_CAPACITY desc) 
order by AUDITORIUM_CAPACITY desc

select FACULTY
from FACULTY
where not exists(select * from PULPIT
where PULPIT.FACULTY=FACULTY.FACULTY)

select top 1
(select avg(NOTE) from PROGRESS 
where SUBJECT like 'ОАиП')[ОАиП],
(select avg(NOTE) from PROGRESS 
where SUBJECT like 'БД')[БД],
(select avg(NOTE) from PROGRESS 
where SUBJECT like 'СУБД')[СУБД]
from PROGRESS 

select NOTE,SUBJECT from PROGRESS
where NOTE>=all(select NOTE from PROGRESS
where SUBJECT like 'СУБД')

select NOTE,SUBJECT from PROGRESS
where NOTE>=any(select NOTE from PROGRESS
where SUBJECT like 'СУБД')