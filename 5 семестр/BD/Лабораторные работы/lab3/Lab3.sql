ALTER PLUGGABLE DATABASE MNV_PDB CLOSE;
DROP PLUGGABLE DATABASE MNV_PDB INCLUDING DATAFILES;


DROP USER U1_MNV_PDB CASCADE;  


DROP USER c##MNV CASCADE;


DROP TABLESPACE ts_MNV INCLUDING CONTENTS AND DATAFILES CASCADE CONSTRAINTS;


DROP TABLESPACE TS_MNV_TEMP INCLUDING CONTENTS AND DATAFILES CASCADE CONSTRAINTS;
drop user U1_MNV_PDB;

DROP ROLE RL_MNVCORE;


DROP PROFILE PF_MNVCORE CASCADE;

select * from dba_pdbs;

--
select * from v$instance;
--
select *  from dba_registry;
--
--alter session set container=cdb$root;
create pluggable database MNV_PDB
    ADMIN USER root identified by 1111  
    roles=(CONNECT)
    CREATE_FILE_DEST='/opt/oracle/oradata/MNV/';
    
    alter pluggable database MNV_PDB close;
     drop pluggable database MNV_PDB including datafiles; 
    
    SELECT username, account_status FROM dba_users WHERE username = 'root';
    
ALTER PLUGGABLE DATABASE MNV_PDB OPEN;
ALTER PLUGGABLE DATABASE MNV_PDB SAVE STATE;
--заходим под админа для пдб
--  
select * from dba_pdbs;
--    
drop tablespace ts_MNV including contents and datafiles;
--    
select * from dba_data_files;
--    
create tablespace ts_MNV
datafile 'ts_MNV.dbf'
size 10m
autoextend on next 5m
maxsize 20m;
--drop tablespace ts_MNV including contents and datafiles;
--
create temporary tablespace TS_MNV_TEMP
tempfile 'TS_MNV_TEMP.dbf'
size 5m
autoextend on next 3m
maxsize 30m;

alter tablespace TS_MNV_TEMP
drop datafile '/opt/oracle/oradata/MNV/TS_MNV_TEMP.dbf';
SELECT name, bytes FROM v$tempfile;



create profile PF_MNVCORE limit
PASSWORD_LIFE_TIME 180
SESSIONS_PER_USER 3
FAILED_LOGIN_ATTEMPTS 7
PASSWORD_LOCK_TIME 1
PASSWORD_REUSE_TIME 10
password_grace_time default
connect_time 180
idle_time 30;

create role RL_MNVCORE;

grant 
    create session,
    create table,
    create view,
    create procedure,
    drop any table,
    drop any view,
    drop any procedure
    to RL_MNVCORE;
    
    
    create user U1_MNV_PDB identified by 12345
    default tablespace ts_MNV quota unlimited on ts_MNV
    temporary tablespace TS_MNV_TEMP
    account unlock;
    grant RL_MNVCORE to U1_MNV_PDB;
    SELECT * FROM dba_sys_privs WHERE grantee = 'U1_MNV_PDB';
    
-----------------------------------------------------------

create table MNV_table
(
username varchar2(20),
balance int
);


insert into mnv_table 
values ('Мирон', 1000);
insert into mnv_table
values ('Никита', 200);
insert into mnv_table
values ('Витальевич', 400);

commit;

select * from mnv_table;


-----------------------------------------------------------

select * from dba_tablespaces;
select file_name, tablespace_name from dba_data_files
union 
select file_name, tablespace_name from dba_temp_files;

select * from dba_roles;
select * from dba_role_privs;

select * from dba_profiles;


select USERNAME, GRANTED_ROLE from dba_users left outer join dba_role_privs on USERNAME=GRANTEE;


-----------------------------------------------------------


create user c##MNV identified by 1111;

grant create session to c##MNV;

grant SYSDBA to c##MNV;


-----------------------------------------------------------

alter pluggable DATABASE MNV_PDB close;
drop pluggable database MNV_PDB including datafiles; 

select file_name, tablespace_name from dba_data_files
union 
select file_name, tablespace_name from dba_temp_files;