let obj = { a: 1 };
const map = new Map();
map.set(obj, 'value');

obj = null; 
console.log([...map.keys()]); 
