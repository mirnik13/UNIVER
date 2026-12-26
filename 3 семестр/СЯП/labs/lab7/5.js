// Создайте модуль counter, который инкапсулирует переменную count и предоставляет методы для инкрементации, 
// декрементации и получения текущего значения. 
// Используйте this для доступа к свойствам.


let counter = (function(){
    let obj = {
        count: 0,
     
        increment()
        {
            this.count++;
            return this.count
        },
        decrement()
        {
            this.count--;
            return this.count
        },
        getCount()
        {
           return this.count;
        }
    }

    return obj;
})();

console.log(counter.increment());
console.log(counter.increment());
console.log(counter.decrement());
console.log(counter.getCount());



/*Модуль — это самодостаточная часть кода, которая инкапсулирует 
определённую функциональность. Основная цель модуля — скрыть детали реализации, предоставив только внешний интерфейс для взаимодействия.*/