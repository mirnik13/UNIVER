const http = require('http');
const get_handler = require('./get_handler');
const post_handler = require('./post_handler');
const put_handler = require('./put_handler');
const delete_handler = require('./delete_handler');
const error = require('./server_error_handler')();
let server = http.createServer();


let http_handler = (req, res) => {
    switch (req.method) {
        case 'GET':     get_handler(req, res);      break;
        case 'POST':    post_handler(req, res);     break;
        case 'PUT':     put_handler(req, res);      break;
        case 'DELETE':  delete_handler(req, res);   break;
        default:        error.handler(res, 409, 'Incorrect request method.'); break;
    }
}



server.listen(5000, () => { console.log('\n[INFO] Server running at localhost:5000/\n'); })
    .on('error', error => { console.log('\n[ERROR] ', error.message); })
    .on('request', http_handler);

    //get
    //http://localhost:5000/api/faculties
    ///api/pulpits
    ///api/subjects
    ///api/auditoriumtypes
    ///api/auditoriums
    ///api/faculty
    //post
    //http://localhost:5000/api/pulpits
    //{"PULPIT": "ТЕСТ", "PULPIT_NAME": "Тестовая", "FACULTY": "ИДиП"}
    //http://localhost:5000/api/faculties
    //{"FACULTY": "ИТ", "FACULTY_NAME": "Информационные технологии"}
    //http://localhost:5000/api/subjects
    //{"SUBJECT": "NODEJS","SUBJECT_NAME": "Программирование на Node.js","PULPIT": "ИСиТ"}
    //http://localhost:5000/api/auditoriumtypes
    //{"AUDITORIUM_TYPE": "СП-А","AUDITORIUM_TYPENAME": "Специализированная аудитория"}
    //http://localhost:5000/api/auditoriumtypes/ЛК
    //GET http://localhost:5000/api/faculty/ЛХФ
    //http://localhost:5000/api/auditoriums
    //{"AUDITORIUM": "500-4","AUDITORIUM_NAME": "500-4","AUDITORIUM_CAPACITY": 25,"AUDITORIUM_TYPE": "ЛК"}
    //test
    //api/pulpits/ТЕСТ
    //http://localhost:5000/api/faculty/ИДИП


    //Для хтмл
    //{"PULPIT": "ТЕСТ", "PULPIT_NAME": "Тестовая", "FACULTY": "ИДиП"}