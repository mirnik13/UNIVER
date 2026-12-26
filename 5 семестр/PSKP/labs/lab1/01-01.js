const http = require("http");

http.createServer(function(request, response){
     
    response.end("<h1>Hello world!</h1>");
     
}).listen(3000);
    console.log('Server running at http://localhost:3000/');
