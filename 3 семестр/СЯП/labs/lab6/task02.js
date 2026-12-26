`use strict`

// task 02

/*
Объект user имеет свойства name, age. 
Создайте объект admin, у которого есть свойства admin и 
все свойства объекта user. Используйте spread оператор.
*/

let user = {
    name: "Bob", 
    age: 22,     
}


console.log(user)


let admin = {
    name: "Ваня",
    place: "Minsk", 
    ...user,         
    time: "11:25"  

}


console.log(admin)
