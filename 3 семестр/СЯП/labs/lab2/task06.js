`use strict`

// task6
/*
Напишите функцию, которая принимает два массива строк arr1 и arr2. 
    Функция возвращает массив arr3, которые содержит строки из arr1, но не входящие в arr2.
*/


let arr1 = ["nik", "hello", "string", "red", "miron"];
let arr2 = ["hi", "world", "nik", "red"];


function f(array1, array2) {

    let arr3 = [];
    let k = 0; // Индекс для добавления элементов в arr3
    let flag = false; // Флаг для отслеживания наличия элемента в array2


    for (let i = 0; i < array1.length; i++) {
        // Сравниваем текущий элемент array1 с каждым элементом array2
        for (let j = 0; j < array2.length; j++) {

            if (array1[i] == array2[j]) {
                flag = true;
            }
        }
        // Если флаг остался false, значит элемент не найден в array2
        if (!flag) {
            arr3[k] = array1[i]; 
            k++; 
        }
        flag = false; 
    }
    

    return arr3;
}


alert(f(arr1, arr2));
