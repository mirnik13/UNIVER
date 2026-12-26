class Task {
    constructor(id, title) {
      this.id = id;
      this.title = title;
      this.completed = false;
    }
  
    toggleCompleted() {
      this.completed = !this.completed;
    }
  
    setTitle(newTitle) {
      this.title = newTitle;
    }
  }
  
  class Todolist {
    constructor() {
      this.tasks = []; 
      this.currentFilter = 'all'; 
    }
  

    addTask(task) {
      this.tasks.push(task); 
      this.render(); 
    }
  
    
    deleteTask(id) {
      this.tasks = this.tasks.filter(task => task.id !== id); 
      this.render(); 
    }
  
    
    filterTasks(filter) {
      switch (filter) {
        case 'completed': 
          return this.tasks.filter(task => task.completed);
        case 'notCompleted': 
          return this.tasks.filter(task => !task.completed);
        default: 
          return this.tasks;
      }
    }
  /*const todolist = new Todolist();
todolist.addTask(new Task(1, 'Сделать проект')); 
 */

/*todolist.deleteTask(1);
 */

/*const completedTasks = todolist.filterTasks('completed'); 
 */
    
    render() {
      const taskList = document.getElementById('taskList');
      taskList.innerHTML = ''; 

      const filteredTasks = this.filterTasks(this.currentFilter); 
      filteredTasks.forEach(task => {
        const taskItem = document.createElement('li');
        taskItem.className = 'task-item'; 
  

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox'; 
        checkbox.checked = task.completed; 
        checkbox.addEventListener('change', () => {
          task.toggleCompleted(); 
          this.render(); 
        });
  
        
        const taskTitle = document.createElement('span');
        taskTitle.textContent = task.title; 
        if (task.completed) {
          taskTitle.style.textDecoration = 'line-through'; 
        }
  
        
        const editButton = document.createElement('button');
        editButton.className = 'edit-button';
        editButton.textContent = 'Редактировать';
        editButton.addEventListener('click', () => {
          const newTitle = prompt('Введите новое название задачи', task.title);
          if (newTitle) {
            task.setTitle(newTitle); 
            this.render(); 
          }
        });
  
        
        const deleteButton = document.createElement('button');
        deleteButton.className = 'delete-button';
        deleteButton.textContent = 'Удалить';
        deleteButton.addEventListener('click', () => {
          this.deleteTask(task.id); 
        });
  
        
        taskItem.appendChild(checkbox);
        taskItem.appendChild(taskTitle);
        taskItem.appendChild(editButton);
        taskItem.appendChild(deleteButton);
  

        taskList.appendChild(taskItem);
      });
    }
  
    
    setFilter(filter) {
      this.currentFilter = filter; 
      this.render(); 
    }
  }
 
  
  const todolist = new Todolist();
  
 function addTask() {
  const taskInput = document.getElementById('taskInput');
  const title = taskInput.value.trim(); 
  if (title) { 
    const task = new Task(Date.now(), title); 
    todolist.addTask(task); 
    taskInput.value = ''; 
  }
}

  
  function filterTasks(filter) {
    todolist.setFilter(filter);
  }
  














 
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  /*Объяснение механики взаимодействия
Пользователь вводит название задачи в поле ввода и нажимает "Добавить":

Вызывается addTask(), которая создает объект Task и передает его в список (Todolist.addTask()).
Список задач перерисовывается через render().
Пользователь нажимает кнопку "Удалить":

Вызывается deleteTask(id) для удаления задачи.
Список перерисовывается через render().
Пользователь переключает чекбокс:

Метод toggleCompleted() изменяет состояние задачи.
Перерисовывается интерфейс для отображения изменений (например, зачеркивание текста задачи).
Пользователь выбирает фильтр (например, "Только выполненные"):

Вызывается filterTasks(filter), меняется текущий фильтр.
render() обновляет отображение только отфильтрованных задач. */
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  /* // Метод для отображения всех задач
  render() {
    const taskList = document.getElementById('taskList'); // Находим элемент списка задач по его ID
    taskList.innerHTML = ''; // Очищаем текущий список задач, чтобы перерисовать

    const filteredTasks = this.filterTasks(this.currentFilter); // Получаем задачи, соответствующие текущему фильтру
    filteredTasks.forEach(task => {
      // Создаем новый элемент списка для каждой задачи
      const taskItem = document.createElement('li');
      taskItem.className = 'task-item'; // Применяем CSS класс

      // Создаем чекбокс для изменения состояния задачи
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = task.completed; // Устанавливаем состояние чекбокса в зависимости от состояния задачи
      checkbox.addEventListener('change', () => {
        task.toggleCompleted(); // Переключаем завершенность задачи
        this.render(); // Перерисовываем список задач
      });

      // Создаем элемент для отображения названия задачи
      const taskTitle = document.createElement('span');
      taskTitle.textContent = task.title; // Отображаем название задачи
      if (task.completed) {
        taskTitle.style.textDecoration = 'line-through'; // Если задача выполнена, зачеркиваем название
      }

      // Кнопка для редактирования задачи
      const editButton = document.createElement('button');
      editButton.className = 'edit-button'; // Применяем CSS класс
      editButton.textContent = 'Редактировать'; // Текст кнопки
      editButton.addEventListener('click', () => {
        const newTitle = prompt('Введите новое название задачи', task.title); // Ввод нового названия через prompt
        if (newTitle) {
          task.setTitle(newTitle); // Если введено новое название, обновляем задачу
          this.render(); // Перерисовываем список задач
        }
      });

      // Кнопка для удаления задачи
      const deleteButton = document.createElement('button');
      deleteButton.className = 'delete-button'; // Применяем CSS класс
      deleteButton.textContent = 'Удалить'; // Текст кнопки
      deleteButton.addEventListener('click', () => {
        this.deleteTask(task.id); // Удаляем задачу по ID
      });

      // Добавляем все элементы в item (включая чекбокс, название, кнопки редактирования и удаления)
      taskItem.appendChild(checkbox);
      taskItem.appendChild(taskTitle);
      taskItem.appendChild(editButton);
      taskItem.appendChild(deleteButton);

      // Добавляем item в общий список задач
      taskList.appendChild(taskItem);
    });
  }

  // Метод для установки фильтра задач (например, "all", "completed", "notCompleted")
  setFilter(filter) {
    this.currentFilter = filter; // Устанавливаем новый фильтр
    this.render(); // Перерисовываем список задач с учетом нового фильтра
  }
}

// Создаем новый список задач
const todolist = new Todolist();

// Функция для добавления задачи, которая привязана к кнопке в интерфейсе
function addTask() {
  const taskInput = document.getElementById('taskInput'); // Получаем поле ввода задачи
  const title = taskInput.value.trim(); // Получаем введенное значение (и обрезаем лишние пробелы)
  if (title) { // Если название задачи не пустое
    const task = new Task(Date.now(), title); // Создаем новую задачу с уникальным ID (по времени)
    todolist.addTask(task); // Добавляем задачу в список
    taskInput.value = ''; // Очищаем поле ввода
  }
}

// Функция для фильтрации задач по выбранному фильтру
function filterTasks(filter) {
  todolist.setFilter(filter); // Устанавливаем новый фильтр и обновляем отображение задач




  Объяснение ключевых моментов:
Класс Task:

Создает задачу с уникальным идентификатором (ID), названием и состоянием (завершена/незавершена).
Методы:
toggleCompleted() для изменения состояния задачи (выполнена/не выполнена).
setTitle(newTitle) для изменения названия задачи.
Класс Todolist:

Управляет списком задач.
Основные методы:
addTask() добавляет новую задачу в список.
deleteTask() удаляет задачу по ID.
filterTasks() фильтрует задачи в зависимости от состояния (выполненные, невыполненные или все).
render() отрисовывает задачи на экране, обновляя DOM. Для этого создается HTML-разметка для каждой задачи, включая чекбоксы, кнопки для редактирования и удаления.
setFilter() позволяет установить текущий фильтр задач.
addTask() и filterTasks():

Эти функции вызываются при взаимодействии с пользовательским интерфейсом (например, когда пользователь добавляет задачу или выбирает фильтр задач). Они используют методы класса Todolist для обновления и отображения задач в UI.
Эти комментарии объясняют, как классы Task и Todolist взаимодействуют друг с другом, а также, как они отвечают за манипуляцию задачами в списке, их отображение и фильтрацию.*/
