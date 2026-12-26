`use strict`

// task 03

/*
Выполнить деструктуризацию объекта store до 3 уровня вложенности. 
После этого вывести значения likesCount из массива posts. 
Выполнить фильтрацию массива dialogs – выбрать пользователей с четными id.   
В массиве messages заменить все сообщения на “Hello user” (использовать метод map).
*/


let store = {
    state: {
        profilePage: {
            
            posts: [
                {id: 1, message: 'Hi', likesCount: 12}, 
                {id: 2, message: 'By', likesCount: 1},  
            ],
            dialogsPage: {
                
                dialogs: [
                    {id: 1, name: 'Valera'},   
                    {id: 2, name: 'Andrey'},
                    {id: 3, name: 'Sasha'},
                    {id: 4, name: 'Viktor'},
                ],
                
                messages: [
                    {id: 1, message: 'hi'},         
                    {id: 2, message: 'hi hi'},
                    {id: 3, message: 'hi hi hi'},
                ],
            },
        },
        sidebar: [], //sidebar представляет собой массив (в данном случае пустой), который может быть предназначен для хранения данных, относящихся к боковой панели приложения (sidebar).
    },
}


let {state: {profilePage: {posts, dialogsPage}}} = store;

let {state: {profilePage}} = store;

let {state} = store


console.log(posts[1])

console.log(profilePage)

console.log(state)


let {state: {profilePage: {dialogsPage: {dialogs}}}} = store


console.log(dialogs)

    
for(let post of posts) {
    console.log(post.likesCount) 
}


let oddId = dialogs.filter(function(dialog) {//Результатом выполнения filter является новый массив, который содержит только те элементы исходного массива, которые соответствуют заданному условию
    return dialog.id % 2 === 0; 
});
console.log(oddId) 


let {state: {profilePage: {dialogsPage: {messages}}}} = store


messages.map(function(mes) { //map — это встроенный метод массивов в JavaScript, который позволяет создать новый массив, преобразовывая каждый элемент исходного массива с помощью заданной функции
    mes.message = "Hello user"; 
});


console.log(messages) 



