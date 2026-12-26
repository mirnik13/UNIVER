`use strict`

// task2
/* 
Реализовать функцию, которая принимает число n и 
    возвращает сумму кубов всех чисел до n включительно. 
*/

function f(n) {
    

    let result = 0; 

    
    for (let i = 1; i <= n; i++) {
        result += i * i * i; 
    }

    return result; 
    


}


let number = prompt("Введите число", 0);
alert(f(number));
