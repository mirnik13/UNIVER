"use strict";

/*
Пользователь управляет движением объекта, 
вводя в модальное окно команды left, right, up, down. 
Объект совершает 10 шагов в заданном направлении 
и запрашивает новую команду. Выводятся все шаги работы генератора, 
включая значения {value, done} и переданные команды.
*/

function SetMoving() {
    let key = prompt("Введите направление: ", "");

    if (["up", "down", "left", "right"].includes(key)) {

        let result = gen.next(key);
        console.log("gen.next():", result);
        

        SetMoving();
    } else {
        console.log("Неверная команда. Завершение программы.");
    }
}

function* Generator() {
    let x = 0;
    let y = 0;

    while (true) {

        let key = yield { x, y };


        switch (key) {
            case "left":
                x -= 10;
                break;
            case "right":
                x += 10;
                break;
            case "up":
                y += 10;
                break;
            case "down":
                y -= 10;
                break;
        }

        console.log(` ${x} ${y}`);
    }
}


let gen = Generator();





SetMoving();
