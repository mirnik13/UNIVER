
create table MNV_T(x number(3) primary key, s varchar2(50));


insert INTO MNV_T (x, s) VALUES (1, 'Первая строка');
insert INTO MNV_T (x, s) VALUES (2, 'Вторая строка');
insert INTO MNV_T (x, s) VALUES (3, 'Третья строка');
commit;


update mnv_t set s = 'Обновлённая вторая строка' where x=2;
update mnv_t set s = 'Обновить третью' where x=3;
commit;


select x, count(*) from mnv_t group by x having count(*) > 1 or x is null;





select * FROM mnv_t;
select * FROM mnv_t WHERE x>1;
select count(*) as "количество строк" from mnv_t;
select max(x) as "максимальное значение" from mnv_t;
select min(x) as "минимальное значение" from mnv_t;
select avg(x) as "среднее значение" from mnv_t;


create table mnv_t1(
    x2 number(3) , description varchar2(50),constraint fk_mnv_t1 FOREIGN KEY (x2) references mnv_t(x)
);


insert into mnv_t1(x2,description)VALUES(2,'данные2');
insert into mnv_t1(x2,description)VALUES(3,'данные3');
commit;


select t.x, t.s, t1.x2, t1.description
from MNV_T t
inner JOIN mnv_t1 t1 ON t.x = t1.x2;

select t.x, t.s, t1.x2, t1.description
from MNV_T t
left JOIN mnv_t1 t1 ON t.x = t1.x2;

select t.x, t.s, t1.x2, t1.description
from MNV_T t
right JOIN mnv_t1 t1 ON t.x = t1.x2;
drop table mnv_t1;
drop table mnv_t;
