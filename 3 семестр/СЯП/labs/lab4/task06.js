let obj = { a: 1 };
const weakMap = new WeakMap();
weakMap.set(obj, 'value');

obj = null; 
alert(weakMap);
