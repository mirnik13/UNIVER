
DROP MATERIALIZED VIEW MV;
DROP VIEW V1;
ALTER TABLE B4 DROP CONSTRAINT fk_b4;
DROP TABLE B4 PURGE;
DROP TABLE A4 PURGE;
DROP PUBLIC SYNONYM SB;
DROP SYNONYM SC;
DROP TABLE C PURGE;
DROP TABLE B PURGE;
DROP TABLE A PURGE;
DROP CLUSTER ABC INCLUDING TABLES;
DROP TABLE T1 PURGE;
DROP SEQUENCE S1;
DROP SEQUENCE S2;
DROP SEQUENCE S3;
DROP SEQUENCE S4;
ALTER PLUGGABLE DATABASE MNV_PDB OPEN;


--1----------------------------------------------------------------




--2-----------------------------------------------------------------

drop sequence S1;

create sequence S1 start with 1000 increment by 10
nominvalue nomaxvalue
nocycle nocache noorder;




select S1.nextval from dual;

select S1.currval from dual;


--3------------------------------------------------------------------

drop sequence S2;

create sequence S2 start with 10 
increment by 10
maxvalue 100
nocycle;


select S2.nextval from dual;

--5-------------------------------------------------------------------


drop sequence S3;


create sequence S3 start with 10
increment by -10
minvalue -100
maxvalue 100
nocycle
order;


select S3.nextval from dual;


--6-------------------------------------------------------------------


drop sequence S4;


create sequence S4 start with 1
increment by 1
maxvalue 10
cycle
cache 5
noorder;

select S4.nextval from dual;

--7-------------------------------------------------------------------

select * from user_sequences;

--8------------------------------------------------------------------

drop table T1 purge;

create table T1(
N1 number(20),
N2 number(20),
N3 number(20),
N4 number(20)
) cache storage (buffer_pool KEEP );


insert into T1 values(S1.nextval, S2.nextval, S3.nextval, S4.nextval);

select * from T1;

--9-------------------------------------------------------------------
drop cluster ABC including tables;

create cluster ABC(
X number(10),
V varchar(12)
) hashkeys 200;


--10-----------------------------------------------------------------
drop table A purge;


create table A(
XA number(10),
VA varchar(12),
YA number(10)
) cluster ABC(XA,VA);

--11----------------------------------------------------------------

drop table B purge;

create table B(
XB number(10),
VB varchar(12),
YB number(10)
) cluster ABC(XB, VB);

insert into B values(1, '1', 1);

--12----------------------------------------------------------------
drop table C purge;


create table C(
XC number(10),
VC varchar(12),
YC number(10)
) cluster ABC(XC, VC);

insert into C values(1, '1', 1);

--13----------------------------------------------------------------

select * from user_clusters;
select * from user_tables;

--14----------------------------------------------------------------

drop synonym SC;


create synonym SC for C;

select * from SC;

--15----------------------------------------------------------------

drop public synonym SB;

create public synonym SB for B;

select * from SB;
SELECT * FROM all_synonyms; 
--16----------------------------------------------------------------



create table A4(
XA number(10) primary key,
VA varchar(12),
YA number(10)
);


create table B4(
XB number(10) ,
VB varchar(12),
YB number(10),
constraint fk_b4 foreign key (XB) references A4(XA)
);

insert into A4 values(1,'один',1);
insert into A4 values(2,'два',2);
insert into A4 values(3,'три',3);
insert into A4 values(4,'четыре',4);

insert into B4 values(1,'один',1);
insert into B4 values(4,'четыре',4);


create view V1 as
Select * from A4 inner join B4 on XA=XB;


select * from V1;

--17-----------------------------------------------------------------

create materialized view MV
refresh force on demand
next sysdate + 1/1440
as 
Select * from A4 inner join B4 on XA=XB;

insert into B4 values(3,'два',1);
commit;
exec dbms_mview.refresh('MV', 'COMPLETE');



select * from MV;



