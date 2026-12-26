`use strict`

// task6
/* 
Создайте башню-пирамиду, состоящую из символов "*". 
В качестве входного параметра приходит число этажей башни.
Пример:
Башня с 3 этажами
 [
   "  *  ",
   " *** ", 
   "*****"
 ]
*/



const c = '*'; 
const gap = ' '; 


function BuildTower(number) {
    let tower = ""; // Переменная для хранения строящейся башни
    tower += gap; 

  
    let maxLength = number * 2 + 1;


    for (let i = 0; i < number; i++) {
        //для добавления пробелов слева 
        for (let k = 0; k < (maxLength + 1) / 2 - i; k++) {
            tower += gap; 
        }

        //для добавления символов на текущем этаже
        for (let j = 1; j <= i * 2 + 1; j++) {
            tower += c; 
        }



        tower += '\n'; 
    }


    return tower;
}


let floorsCount = prompt("Количество этажей: ");


alert(BuildTower(floorsCount));
console.log(BuildTower(floorsCount));






