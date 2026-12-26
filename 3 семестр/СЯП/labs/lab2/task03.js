`use strict`

// task3
/* 
Реализовать функцию, которая принимает один аргумент – массив чисел и 
    возвращает среднее арифметическое всех элементов массив. 
*/

function f(array) {
    let sum = 0; 

    
    for (let i = 0; i < array.length; i++) {
        sum += array[i]; 
    }


    return sum / array.length;
}


let array = [2, 5, 4, 3];

alert(f(array));
