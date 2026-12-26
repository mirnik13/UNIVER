`use strict`

//task 01

/*
Имеется массив numbers. Сохранить первый элемент массива 
в переменную y используя деструктуризацию.
*/


let numbers = [2, 5, 7, 1, 9];



let [y,,z] = numbers;


console.log(numbers); 


console.log(y); 

//let [, , third, , fifth] = numbers;
//console.log(third); 
//console.log(fifth); 
//let [a, b, ...rest] = numbers;
//Деструктуризация в JavaScript позволяет извлекать значения из массивов или свойства из объектов и присваивать их переменным