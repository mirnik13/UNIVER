// Создайте объект car с тремя свойствами: make, model, и year. 
// Сначала определите их с параметрами, разрешающими изменение и удаление. 
// Затем переопределите дескрипторы, чтобы все свойства стали неизменяемыми.
let car2 = {
    model: "OPEL",
    year: 2019,
    make: true
}
Object.defineProperties(car2, {
    model:{writable: true, configurable: true},
    year:{writable: true, configurable: true},
    make:{writable: true, configurable: true},
})

alert(car2.model);
car2.model = "BMW";
alert(car2.model);

alert(car2.year);
car2.year = 2020;
alert(car2.year);

alert(car2.make);
car2.make = false;
alert(car2.make);

Object.defineProperties(car2, {
    model:{writable: false, configurable: false},
    year:{writable: false, configurable:false},
    make:{writable: false, configurable:false},
})

alert(car2.model);
car2.model = "OPEL";
alert(car2.model);

alert(car2.year);
car2.year = 2019;
alert(car2.year);

alert(car2.make);
car2.make = true;
alert(car2.make);
