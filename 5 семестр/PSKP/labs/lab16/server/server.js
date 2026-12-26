const http = require('http');
const { graphql, buildSchema } = require('graphql');
const { handleResponse, handleError } = require('./response_handler');
const { DB } = require('../database/db_module');
const schema = buildSchema(require('fs').readFileSync('../database/schema.graphql').toString());
const resolver = require('./resolver');
const server = http.createServer();




const http_handler = (req, res) => {
    if (req.method === 'POST') {
        let reqData = '';
        req.on('data', chunk => { reqData += chunk; });
        req.on('end', () => {

            try {
                let json = JSON.parse(reqData);
                let variables = json.variables ? json.variables : {};
                console.log('\nQUERY:\n', json);

                if (json.query) {
                    graphql(schema, json.query, resolver, context, variables)
                        .then(result => {
                            if (result.errors) {
                                let json = JSON.stringify({ errorMessage: result.errors[0].message }, null, 4);
                                handleError(res, '\n[ERROR] Query:\n', json);
                            }
                            else if (result.data) {
                                let json = JSON.stringify(result.data, null, 4);
                                handleResponse(res, '\nRESULT:\n', json);
                            }
                        })
                }

                else if (json.mutation) {
                    graphql(schema, json.mutation, resolver, context, variables)
                        .then(result => {
                            if (result.errors) {
                                let json = JSON.stringify({ errorMessage: result.errors[0].message }, null, 4);
                                handleError(res, '\n[ERROR] Mutation:\n', json);
                            }
                            else if (result.data) {
                                let json = JSON.stringify(result.data, null, 4);
                                handleResponse(res, '\nRESULT:\n', json);
                            }
                        })
                }

                else {
                    handleError(res, '\n[ERROR]\n', JSON.stringify({ errorMessage: 'Invalid JSON request. Enter query or mutation' }));
                }
            }

            catch (err) {
                handleError(res, '\n[ERROR]\n', JSON.stringify({ errorMessage: `Request error: ${err.message}` }));
            }
        })
    }

    else {
        handleError(res, '\n[ERROR]\n', JSON.stringify({ errorMessage: 'Incorrect method' }));
    }
}




const context = DB(err => {
    if (err)
        console.error('[ERROR] Cannot connect to database.');
    else {
        console.log('\n[OK] Succesfully connected to database.');
        server.listen(5000, () => { console.log('[INFO] Server running at localhost:5000/') })
            .on('error', err => { console.log('[ERROR] ', err.code); })
            .on('request', http_handler);
    }
});
//post
//http://localhost:5000/
//проверка get
//{ "query": "query { getFaculties { FACULTY FACULTY_NAME } }"}
//{"query": "query { getFaculties(FACULTY: \"ИДиП\") { FACULTY FACULTY_NAME } }"}
//{"query": "query { getPulpits { PULPIT PULPIT_NAME FACULTY } }"}
//{"query": "query { getPulpits(PULPIT: \"ИСиТ\") { PULPIT PULPIT_NAME } }"}
// "query": "query { getTeachers(TEACHER: \"СМЛВ\") { TEACHER TEACHER_NAME PULPIT } }"
//{"query": "query { getTeachers { TEACHER TEACHER_NAME PULPIT } }"}
//{"query": "query { getSubjects { SUBJECT SUBJECT_NAME PULPIT } }"}
//{"query": "query { getSubjects(SUBJECT: \"СУБД\") { SUBJECT SUBJECT_NAME } }"}
//{"query": "query { getTeachersByFaculty(FACULTY: \"ИДиП\") { FACULTY TEACHERS { TEACHER_NAME } } }"}
//{"query": "query { getSubjectsByFaculties(FACULTY: \"ЛХФ\") { PULPIT PULPIT_NAME SUBJECTS { SUBJECT_NAME } } }"}

//{"mutation": "mutation { setFaculty(FACULTY: \"ФИТ\", FACULTY_NAME: \"Факультет ИТ\") { FACULTY FACULTY_NAME } }"}
//{"mutation": "mutation { setPulpit(PULPIT: \"ИСиТ\", PULPIT_NAME: \"Информ. систем и техн.\", FACULTY: \"ИДиП\") { PULPIT PULPIT_NAME } }"}
//{"mutation": "mutation { setTeacher(TEACHER: \"ИВНВ\", TEACHER_NAME: \"Иванов И.И.\", PULPIT: \"ИСиТ\") { TEACHER TEACHER_NAME } }"}
//{"mutation": "mutation { setSubject(SUBJECT: \"БД\", SUBJECT_NAME: \"Базы данных\", PULPIT: \"ИСиТ\") { SUBJECT SUBJECT_NAME } }"}
//{"mutation": "mutation { delFaculty(FACULTY: \"ФИТ\") { FACULTY FACULTY_NAME } }"}
//{"mutation": "mutation { delPulpit(PULPIT: \"ИТ\") { PULPIT PULPIT_NAME } }"}
//{"mutation": "mutation { delTeacher(TEACHER: \"ИВНВ\") { TEACHER TEACHER_NAME } }"}
//{"mutation": "mutation { delSubject(SUBJECT: \"БД\") { SUBJECT SUBJECT_NAME } }"}