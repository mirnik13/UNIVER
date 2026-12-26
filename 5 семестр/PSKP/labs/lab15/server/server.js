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
    ///api/pulpits
    //http://localhost:5000/api/faculties
    //post
    //http://localhost:5000/api/faculties
    //{
    // "faculty": "ЛХФ",
    //"faculty_name": "Лесохозяйственный факультет"
    //}
    //http://localhost:5000/api/pulpits
    //{
    //"pulpit": "ТЛ",
    //"pulpit_name": "Кафедра технологии лесозаготовок",
    //"faculty": "ИТ"
    //}
    //put
    //http://localhost:5000/api/faculties
    //{
    //"faculty": "ЛХФ",
    //"faculty_name": "Обновленное название факультета"
    //}
    //delete
    //http://localhost:5000/api/faculties/ЛХФ