`use strict`

// task04
/* 
Создайте коллекцию WeakMap для кеширования результатов функции. 
WeakMap должен содержать входные параметры функции и результаты расчета.  
Функция должна выполняться только в том случае, если в кэше нет данных, 
иначе – берем данные из WeakMap.
*/


function CacheFunc(map, func, obj) {
    
    if (map.has(obj)) {
        alert("Значения есть в кеше. Результат = " + map.get(obj)); 
    } else {
        
        const result = func(obj.v1, obj.v2);
        alert("Результат вызова функции = " + result); 
        map.set(obj, result); 
    }
}

let operation = (x, y) => x * y + x;


let collection = new WeakMap();


let key = { v1: 13, v2: 2 }; 


CacheFunc(collection, operation, key); 
CacheFunc(collection, operation, key); 









