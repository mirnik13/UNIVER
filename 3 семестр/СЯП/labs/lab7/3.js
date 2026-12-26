// Создайте функцию-конструктор Book, 
// которая создает объекты с методами getTitle и getAuthor.


function Book(){//это конструктор, специальный вид функции, используемый для создания объектов с одинаковыми свойствами и методами.
    this.title = "Book";
    this.author = "author";
    this.getTitle = function(){
        return this.title;
    }
    this.getAuthor = function(){
        return this.author;
    }
}

let book = new Book();//new - создание объекта
alert(book.getTitle());
alert(book.getAuthor());









//Когда функция вызывается как new User(...), происходит следующее:
//1.	Создаётся новый пустой объект, и он присваивается this.
//2.	Выполняется код функции. Обычно он модифицирует this, добавляет туда новые свойства.
//3.	Возвращается значение this.


//Метод getTitle вызывается на объекте book. Внутри метода, this ссылается на объект book.
//Возвращается значение свойства title, т.е. "Book".