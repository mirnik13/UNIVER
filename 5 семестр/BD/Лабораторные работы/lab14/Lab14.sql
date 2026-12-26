
alter pluggable database MNV_PDB open;
alter system set job_queue_processes = 5;--фоновые процессы
grant create job to MNV;


-- Исходная таблица
create table pharmacy (
    drug_id number primary key,
    drug_name varchar2(100) not null,
    price number(10,2) check (price >= 0)
);

-- Таблица для перемещенных данных (архив дорогих лекарств)
create table expensive_drugs (
    drug_id number,
    drug_name varchar2(100),
    price number(10,2),
    archived_at date default sysdate
);

-- Таблица логирования
create table pharmacy_log (
    status varchar2(20), 
    operation_date date,
    error_code number,
    error_message varchar2(500)
);

-- Процедура переноса данных (Лекарства дороже 5000 перемещаются в архив)
create or replace procedure ARCHIVE_EXPENSIVE_DRUGS
is
    errm varchar2(500);
    errcode number;
begin
    
    insert into expensive_drugs (drug_id, drug_name, price)
    select drug_id, drug_name, price 
    from pharmacy 
    where price > 5000;

    
    delete from pharmacy where price > 5000;

    
    insert into pharmacy_log values('SUCCESS', sysdate, null, null);
    commit;
exception 
    when others then
        errcode := sqlcode;
        errm := sqlerrm;
        insert into pharmacy_log values('FAILURE', sysdate, errcode, errm);
        commit;
end;
/

-- Регистрация задания в DBMS_JOB 
declare 
    job_number user_jobs.job%type;
begin
    dbms_job.submit(
        job       => job_number, 
        what      => 'begin ARCHIVE_EXPENSIVE_DRUGS(); end;', 
        next_date => sysdate, 
        interval  => 'sysdate + 7'
    );
    commit;
    dbms_output.put_line('Job ID: ' || job_number);
end;
/

-- 4. Проверка состояния задания
select job, last_date, next_date, broken, what from user_jobs;
select * from pharmacy_log;

-- 5. Управление заданием 
begin
    dbms_job.run(1); -- Выполнить сейчас
end;

begin 
    dbms_job.broken(2, true); -- Приостановить
end;

begin 
    dbms_job.broken(2, false); -- Возобновить
end;

begin 
    dbms_job.remove(1); -- Удалить задание
end;

-- Изменение интервала на ежеминутный для теста
begin
    dbms_job.change(
        job       => 2,
        what      => 'begin ARCHIVE_EXPENSIVE_DRUGS(); end;',
        next_date => sysdate,
        interval  => 'sysdate + 1/1440'
    );
    commit;
end;
/

--  Создание расписания 
begin
    dbms_scheduler.create_schedule(
        schedule_name   => 'sch_pharmacy_weekly',
        start_date      => systimestamp,
        repeat_interval => 'FREQ=MINUTELY', -- В реальности: 'FREQ=WEEKLY; BYDAY=MON'
        comments        => 'Еженедельное архивирование медикаментов'
    );
end;
/

-- 2. Создание программы
begin
    dbms_scheduler.create_program(
        program_name        => 'pr_archive_drugs',
        program_type        => 'STORED_PROCEDURE',
        program_action      => 'ARCHIVE_EXPENSIVE_DRUGS',
        number_of_arguments => 0,
        enabled             => true,
        comments            => 'Программа переноса дорогих лекарств'
    );
end;
/

-- 3. Создание задания (Job)
begin 
    dbms_scheduler.create_job(
        job_name      => 'jb_pharmacy_main',
        program_name  => 'pr_archive_drugs',
        schedule_name => 'sch_pharmacy_weekly',
        enabled       => true
    );
end;
/
INSERT INTO pharmacy VALUES (1, 'Аспирин', 100);
INSERT INTO pharmacy VALUES (2, 'Дорогой Витамин', 9000);
COMMIT;
SELECT * FROM expensive_drugs;
-- Управление и мониторинг DBMS_SCHEDULER:

-- Принудительный запуск
exec dbms_scheduler.run_job('jb_pharmacy_main');

-- Остановка (пауза)
exec dbms_scheduler.disable('jb_pharmacy_main');

-- Удаление
-- exec dbms_scheduler.drop_job('jb_pharmacy_main');

-- Просмотр созданных объектов
select program_name, enabled from user_scheduler_programs;
select schedule_name, repeat_interval from user_scheduler_schedules;
select job_name, state, next_run_date from user_scheduler_jobs;

-- Детальный лог выполнения 
select job_name, status, error#, run_duration, actual_start_date 
from user_scheduler_job_run_details
order by actual_start_date desc;
