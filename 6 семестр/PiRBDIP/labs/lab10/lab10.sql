CREATE OR REPLACE DIRECTORY LOB_DIR AS '/opt/oracle/lob_storage';
GRANT READ, WRITE ON DIRECTORY LOB_DIR TO lob_user;

DROP TABLE user_profiles;
CREATE TABLE user_profiles (
    id NUMBER PRIMARY KEY,
    fio VARCHAR2(100),
    foto BLOB,------
    doc BFILE--------
) LOB (foto) STORE AS lob_seg (TABLESPACE lob_ts);


INSERT INTO user_profiles (id, fio, foto, doc)
VALUES (1, 'первый 1', EMPTY_BLOB(), BFILENAME('LOB_DIR', 'lab.pdf'));
COMMIT;


DECLARE
    l_blob  BLOB;
    l_file  BFILE := BFILENAME('LOB_DIR', 'shrek.jpg');
BEGIN
    SELECT foto INTO l_blob FROM user_profiles WHERE id = 1 FOR UPDATE;
    DBMS_LOB.FILEOPEN(l_file, DBMS_LOB.FILE_READONLY);
    DBMS_LOB.LOADFROMFILE(l_blob, l_file, DBMS_LOB.GETLENGTH(l_file));
    DBMS_LOB.FILECLOSE(l_file);
    COMMIT;
END;
/


SELECT id, fio, 
       DBMS_LOB.GETLENGTH(foto) as foto_bytes, 
       DBMS_LOB.GETLENGTH(doc) as pdf_bytes ,
       doc,foto
FROM user_profiles;