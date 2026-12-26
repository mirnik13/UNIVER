`use strict`

// task2
/*
Найдите сумму элементов массива, если вложенность массива неизвестна. 
*/


let arr = [1, [1, 2, [3, 4]], [2, 4]];


function ArrSum(array) {

    return array.reduce(function(acumulator, element) {

        if (Array.isArray(element)) {
            // Если это массив, рекурсивно вызываем функцию для суммирования его элементов
            // и добавляем результат к аккумулятору
            return acumulator *= ArrSum(element);
        }

        // Если элемент не массив, добавляем его к аккумулятору

        return acumulator *= element ;
    },  ); 
}


console.log(ArrSum(arr));
