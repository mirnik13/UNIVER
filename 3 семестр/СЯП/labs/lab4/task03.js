`use strict`

// task03
/*
Используя коллекцию Map и ее методы, реализуйте хранилище товаров. 
В корзине хранится информация о товаре: id (ключ в коллекции Map), название, количество товара, цена. 
Разработайте функции, которые:  
- добавляют товар, 
- удаляют товар из списка по id, 
- удаляют товары по названию (учтите, что названия товаров могут повторяться), 
- изменяют количество каждого товара,
- изменяют стоимость товара.
Рассчитайте количество позиций в списке и сумму стоимости всех товаров.
*/


let productStorage = new Map();


let product;
let flag = true; 
let action; 
let tempName; 
let tempCount; 
let tempCost; 
let key; 


while(flag) {
    
    action = prompt("Выберите действие со списком:\n\
1 - добавить товар\n2 - удалить товар по id\n3 - удалить товар по названию\n\
4 - изменить количество товара\n5 - изменить стоимость товара\n6 - выход из программы", 6);

    
    switch(action) {
        case 1: 
            {
                
                product = new Object();
                key = prompt("Введите ключ: "); 
                
                alert(Add(key, product, productStorage) ? "Товар добавлен" : "Товар не добавлен");
                break;
            }
        case 2: 
            {
                key = prompt("Введите ключ, который хотите удалить: "); 
                alert(DeleteOnId(key, productStorage) ? "Товар удален" : "Товар не был удален");
                break;
            }
        case 3: 
            {
                tempName = prompt("Введите название товара который хотите удалить: ", ""); 
                tempName = tempName.toLowerCase(); 
                
                
                alert(DeleteOnName(tempName, productStorage) ? "Объект удален" : "Объект не удален");
                break;
            }
        case 4: 
            {
                let key = prompt("Введите ключ продукта который хотите изменить: ", ""); 
                
                alert(ChangeCountOfProduct(key, productStorage) ? "Количество изменено" : "Количество не изменено");
                break;
            }
        case 5: 
            {
                let cost = prompt("Введите новую цену: ", ""); 
                
                alert(ChangeCostOfProduct(cost, productStorage) ? "Цена изменена" : "Цена не изменена");
                break;
            }
        case 6: 
            {
                flag = false; 
                alert("Вы вышли из программы!"); 
                break;
            }
        default: 
            alert("Выбран некорректный пункт!"); 
    }
    
    alert(ShowList(productStorage));
}

// Функция для добавления товара в хранилище
function Add(key, obj, collection) {
    
    obj = new Object();

    // Проверяем, существует ли уже товар с таким ключом
    if(productStorage.has(key)) {
        alert("Такой ключ уже есть!"); 
        return false; 
    }
    // Запрашиваем данные о товаре у пользователя
    obj.name = (prompt("Введите название товара: ", "")).toLowerCase(); 
    obj.count = prompt("Введите количество товара: ", 0); 
    obj.cost = prompt("Введите цену на товар: ", 0); 

    // Проверяем корректность введенных данных
    if(!(obj.count > 0 && obj.cost > 0 && obj.name != "")) {
        obj = null; 
        alert("Введены некорректные данные товара!"); 
        return false; 
    }
    // Добавляем товар в хранилище
    collection.set(key, obj);
    return true; 
}

// Функция для удаления товара по ID
DeleteOnId = (key, collection) => collection.delete(key); 

// Функция для удаления товара по названию
function DeleteOnName(delName, collection) {
    let flag = false; 
    
    for(let [id, item] of collection.entries()) {
        
        if(item.name == delName && collection.delete(id)) {
            flag = true; 
        }
    }
    return flag; 
}

// Функция для изменения количества товара
function ChangeCountOfProduct(id, collection) {
    if(collection.has(id)) { 
        
        collection.get(id).count = prompt("Введите новое количество товара: ", "");
        return true; 
    }
    return false; 
}

// Функция для изменения стоимости товара
function ChangeCostOfProduct(id, collection) {
    if(collection.has(id)) { 
        
        collection.get(id).cost = prompt("Введите новую цену товара: ", "");
        return true; 
    }
    return false; 
}

// Функция для отображения текущего списка продуктов
function ShowList(collection) {
    let str = ""; 
    
    for(let obj of collection.entries()) {
        // Добавляем информацию о продукте в строку
        str += `key: ${obj[0]} name: ${obj[1].name} cost: ${obj[1].cost} count: ${obj[1].count}\n`;
    }
    str += `Количество продуктов: ${collection.size}`; 
    return str; 
}
