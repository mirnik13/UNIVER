// Создайте объект user, который имеет свойства firstName и lastName. 
// Добавьте геттер для получения полного имени и сеттер для изменения полного имени.

let user2 = {
    _firstname: "Nikita",
    _lastname: "Miron",
    get fullname(){
        return (`${this._firstname} ${this._lastname}`);
    },
    set fullname(fl){
        [this._firstname, this._lastname] = fl.split(' ');
    }
}
alert(user2.fullname);
user2.fullname = "Ivan Ivanych";
alert(user2.fullname);

//Геттер fullname комбинирует два свойства _firstname и _lastname в одну строку, представляющую полное имя пользователя.
//Сеттер fullname принимает строку, разделяет её на две части и присваивает эти части как имя и фамилию пользователя.