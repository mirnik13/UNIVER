CREATE EXTENSION dblink;

create server server_fitness_club_remote
foreign data wrapper dblink_fdw
options(host 'localhost', dbname 'fitness_club', port '5435');

grant usage on foreign server server_fitness_club_remote to postgres;

create user mapping
for postgres 
server server_fitness_club_remote 
options(user 'postgres', password '296164039');

--DROP USER MAPPING FOR postgres SERVER server_testdb_remote;

-- SELECT dblink_exec('conn_db_link', 
--     'SELECT public.Check_Expired_Subscriptions(); 
--      SELECT training.Close_Expired_Trainings();');

-- select dblink_connect('conn_db_link', 'server_testdb_remote')


-- select * from pgagent.pga_schedule;
-- select * from pgagent.pga_job;
-- select * from pgagent.pga_jobstep;
-- select * from pgagent.pga_jobsteplog order by jslstart desc;

DO $$
DECLARE
    jid integer;
    scid integer;
BEGIN
-- Creating a new job
INSERT INTO pgagent.pga_job(
    jobjclid, jobname, jobdesc, jobhostagent, jobenabled
) VALUES (
    1::integer, 'Expired_Status'::text, ''::text, ''::text, true
) RETURNING jobid INTO jid;

-- Steps
-- Inserting a step (jobid: NULL)
INSERT INTO pgagent.pga_jobstep (
    jstjobid, jstname, jstenabled, jstkind,
    jstconnstr, jstdbname, jstonerror,
    jstcode, jstdesc
) VALUES (
    jid, 'Expired_Status_Job'::text, true, 's'::character(1),
    ''::text, 'postgres'::name, 'f'::character(1),
    'select dblink_connect(''conn_db_link'',''server_fitness_club_remote'');
SELECT dblink_exec(''conn_db_link'', 
    ''SELECT public.Check_Expired_Subscriptions(); 
     SELECT training.Close_Expired_Trainings();'');'::text, ''::text
) ;

-- Schedules
-- Inserting a schedule
INSERT INTO pgagent.pga_schedule(
    jscjobid, jscname, jscdesc, jscenabled,
    jscstart,     jscminutes, jschours, jscweekdays, jscmonthdays, jscmonths
) VALUES (
    jid, 'Expired_Status_SC'::text, ''::text, true,
    '2024-12-15 00:00:00+03'::timestamp with time zone, 
    -- Minutes
    '{f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f,f}'::bool[]::boolean[],
    -- Hours
    '{t,t,t,t,t,t,t,t,t,t,t,t,t,t,t,t,t,t,t,t,t,t,t,t}'::bool[]::boolean[],
    -- Week days
    '{t,t,t,t,t,t,t}'::bool[]::boolean[],
    -- Month days
    '{t,t,t,t,t,t,t,t,t,t,t,t,t,t,t,t,t,t,t,t,t,t,t,t,t,t,t,t,t,t,t,t}'::bool[]::boolean[],
    -- Months
    '{t,t,t,t,t,t,t,t,t,t,t,t}'::bool[]::boolean[]
) RETURNING jscid INTO scid;
END
$$;