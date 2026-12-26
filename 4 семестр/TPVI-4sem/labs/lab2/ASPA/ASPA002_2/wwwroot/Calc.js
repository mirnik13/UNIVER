// Функция сложения
function Sum(a, b) {
    return a + b;
}

// Функция вычитания
function Sub(a, b) {
    return a - b;
}

// Функция умножения
function Mul(a, b) {
    return a * b;
}

// Функция деления (с проверкой деления на ноль)
function Div(a, b) {
    if (b === 0) {
        return "Ошибка: деление на 0";
    }
    return a / b;
}

// Ожидание загрузки документа перед обновлением значений
document.addEventListener("DOMContentLoaded", function () {
    document.getElementById("sum").innerHTML = Sum(7, 3);
    document.getElementById("sub").innerHTML = Sub(7, 3);
    document.getElementById("mul").innerHTML = Mul(7, 3);
    document.getElementById("div").innerHTML = Div(7, 3).toFixed(2);
});
