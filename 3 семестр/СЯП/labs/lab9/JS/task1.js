
const Shape = {
    type: '',
    color: '',
    size: '',
};

const Circle = {
    type: 'circle',
    __proto__ : Shape
};

const Square = {
    __proto__ : Shape,
    type: 'square'
};

const Triangle = {
    __proto__ : Shape,
    type: 'triangle',
    sides: 3// У треугольника есть дополнительное свойство "количество сторон".
};

const yellowSquare = {
    __proto__ : Square,
    color: 'yellow',
    size: 'large'
};

const smallYellowSquare = {
    __proto__ : Square,
    color: 'yellow',
    size: 'small'
};

const greenCircle = {
    __proto__ : Circle,
    color: 'green',
    size: 'large'
};

const triangleWithTwoLines = {
    __proto__ : Triangle,
    color: 'black',
    lines: 2
};

const triangleWithThreeLines = {
    __proto__ : Triangle,
    color: 'black',
    lines: 3
};

console.log(greenCircle.color); 


console.log(triangleWithThreeLines.lines);


console.log('color' in smallYellowSquare);




/*Цепочка прототипов:

Когда объект обращается к свойствам или методам, которых у него нет, JavaScript ищет их в его прототипах. Этот процесс называется поиском по цепочке прототипов.
Если свойство найдено в объекте или его прототипе, оно возвращается. В противном случае поиск продолжается в более высоких уровнях прототипов.
Геттер GetColor:

Геттер GetColor в объекте Shape просто возвращает значение свойства color для объектов, где оно определено. Если же свойство color не определено в текущем объекте, JavaScript ищет его в прототипах.
Таким образом, использование __proto__ позволяет связать объекты через прототипы, а геттеры и цепочка прототипов дают гибкость в использовании и расширении свойств и методов. */
//Использование __proto__ связывает объекты через цепочку прототипов, что позволяет наследовать свойства.
//GetColor используется для получения значения свойства color, если это свойство не переопределено, оно будет взято из цепочки прототипов.