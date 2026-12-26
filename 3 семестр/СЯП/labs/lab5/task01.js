`use strict`


let currentCount = 1;

function makeCounter() {
    //let currentCount = 1;
    return function() {  
        
        return currentCount++;
    };
}


let counter = makeCounter();

let counter2 = makeCounter();


alert(counter()); //1

alert(counter()); //2


alert(counter2()); //3

alert(counter2()); //4

