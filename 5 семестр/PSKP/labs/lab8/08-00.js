const http = require("http");
const controller = require('./controller')

http.createServer(function(req, res){
     if (req.method === 'GET') {
        controller.getReq(req, res);
     } else if (req.method === 'POST') {
        controller.postReq(req, res);
     }
     
}).listen(5000, "127.0.0.1", function(){
    console.log("Сервер начал прослушивание запросов на порту 5000");
});

//  Ex1
//браузер
//console.log('Сервер запушен на http://localhost:5000/connection?set=4');
//  Ex2
//браузер
//console.log('Сервер запушен на http://localhost:5000/headers');
//  Ex3
//браузер
//console.log('Сервер запушен на http://localhost:5000/parameter?x=15&y=3');
//  Ex4
//браузер
//console.log('Сервер запушен на http://localhost:5000/parameter/15/6');
//  Ex5
//браузер
//console.log('Сервер запушен на http://localhost:5000/socket');
//console.log('Сервер запушен на http://localhost:5000/close');

//постман метод пост
//raw-text
//http://localhost:6000/req-data

//  Ex6
//get в постмане 
//либо  браузер
//console.log('Сервер запушен на http://localhost:5000/resp-status?code=222&mess=dfgfdglf');
//  Ex7
//браузер
//console.log('Сервер запушен на http://localhost:5000/formparameter');

//  Ex8
//постман пост body:json
/*
{
    "_comment": "Lab8",
    "x": 10, "y": 20,
    "s": "Message",
    "m": ["a", "b", "c"],
    "o": {"name": "Ivan", "id": 1}
}
*/
//console.log('Сервер запушен на http://localhost:5000/json');

//  Ex9
//постман пост xml
/*
<req id="28">
    <x value="10"/><x value="20"/>
    <m value="Hello"/><m value="World"/>
</req> */
//console.log('Сервер запушен на http://localhost:5000/xml');
//  Ex10
//браузер
//постман гет
//console.log('Сервер запушен на http://localhost:5000/files');
//  Ex11
//браузер
//console.log('Сервер запушен на http://localhost:5000/files/test1.txt');
//  Ex12
//браузер
//console.log('Сервер запушен на http://localhost:5000/upload');