class Human {
    constructor(firstName, lastName, birthYear, address) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.birthYear = birthYear;
        this.address = address;
    }

    get age() {
        const currentYear = new Date().getFullYear();
        return currentYear - this.birthYear;
    }

    set age(newAge) {
        const currentYear = new Date().getFullYear();
        this.birthYear = currentYear - newAge;
    }

    setAddress(newAddress) {
        this.address = newAddress;
    }
}

const person1 = new Human("Иван", "Иванов", 1970, "Минск");

person1.setAddress("Гродно");

person1.age = 25;

class Student extends Human {
    constructor(firstName, lastName, birthYear, address, faculty, course, group, recordBook) {
        super(firstName, lastName, birthYear, address);
        this.faculty = faculty;
        this.course = course;
        this.group = group;
        this.recordBook = recordBook; 
    }

    setCourse(newCourse) {
        this.course = newCourse;
    }

    setGroup(newGroup) {
        this.group = newGroup;
    }

    getFullName() {
        return `${this.firstName} ${this.lastName}`;
    }

    getFacultyCode() {
        return this.recordBook.charAt(0); 
    }

    getSpecialtyCode() {
        return this.recordBook.charAt(1);
    }
}

class Faculty {
    constructor(name, numGroups, numStudents) {
        this.name = name;
        this.numGroups = numGroups;
        this.numStudents = numStudents;
        this.students = []; 
    }

    addStudent(student) {
        this.students.push(student);
        this.numStudents++;
    }

    setNumGroups(newNumGroups) {
        this.numGroups = newNumGroups;
    }

    setNumStudents(newNumStudents) {
        this.numStudents = newNumStudents;
    }

    getDev() {
        return this.students.filter(student => student.getSpecialtyCode() === '3');
    }

    getGroup(groupNumber) {
        return this.students.filter(student => student.group === groupNumber);
    }
}

const student1 = new Student("Alex", "Petrov", 2000, "Minsk", "FIT", 3, 10, "73201301");
const student2 = new Student("Maria", "Ivanova", 2001, "Minsk", "FIT", 2, 10, "71202302");
const student3 = new Student("Sasha", "Novik", 2002, "Minsk", "FIT", 1, 5, "71203303");

const fitFaculty = new Faculty("FIT", 10, 300);

fitFaculty.addStudent(student1);
fitFaculty.addStudent(student2);
fitFaculty.addStudent(student3);

console.log(student1.getFullName()); 
console.log(student1.age); 
student1.age = 23; 
console.log(student1.birthYear); 

console.log(fitFaculty.getDev());
console.log(fitFaculty.getGroup(10)); 

student1.setCourse(3);
student1.setGroup(11);
console.log(student1.course);
console.log(student1.group); 










/*Конструктор Human:

constructor(firstName, lastName, birthYear, address) — это метод, который запускается при создании нового объекта. Он принимает параметры, такие как имя, фамилия, год рождения и адрес, и присваивает их свойствам объекта с помощью this.
Геттер и Сеттер для age:

Геттер age() — возвращает возраст человека, вычисляя разницу между текущим годом и годом рождения.
Сеттер age(newAge) — позволяет установить новый возраст, изменяя год рождения таким образом, чтобы при пересчете возраста получался заданный. Этот подход не меняет возраст напрямую, а пересчитывает год рождения.
Метод setAddress(newAddress):

Этот метод позволяет обновить адрес, если нужно. 

Класс Student наследует от класса Human:

Это позволяет студенту быть не только человеком, но и содержать дополнительные свойства, такие как:
faculty — факультет, на котором учится студент.
course — курс, на котором находится студент.
group — номер группы.
recordBook — номер зачётки, который позволяет получать коды факультета и специальности.
Методы класса Student:

setCourse(newCourse) и setGroup(newGroup) — позволяют обновить курс и группу студента.
getFullName() — возвращает полное имя студента, собрав его из свойств firstName и lastName.
getFacultyCode() и getSpecialtyCode() — возвращают код факультета и специальности на основе первых двух символов записи в зачётке (в строке recordBook).
Конструктор Faculty:

Конструктор этого класса получает название факультета, количество групп, количество студентов и создает пустой массив students для хранения студентов, принадлежащих этому факультету.
Методы класса Faculty:

addStudent(student) — добавляет студента на факультет и увеличивает количество студентов.
setNumGroups(newNumGroups) и setNumStudents(newNumStudents) — позволяют изменять количество групп и студентов на факультете.
getDev() — возвращает студентов, которые учатся на специальности, код которой начинается с "3". Это делается с использованием метода filter, который возвращает новый массив студентов, удовлетворяющих данному условию.
getGroup(groupNumber) — возвращает студентов из определенной группы.
Как работает код:

Мы создаем три объекта студента, которые будут представлять студентов на факультете.
Факультет FIT создается с определёнными параметрами: 10 групп и 300 студентов.
Студенты добавляются на факультет с помощью метода addStudent, который увеличивает количество студентов на факультете.
Вывод информации:
Функции student1.getFullName() и student1.age выводят полное имя и возраст студента соответственно.
Мы меняем возраст студента с помощью сеттера age и проверяем, что изменился год рождения.
Мы фильтруем студентов факультета по специальности (позначению кода "3") и группам, чтобы вывести всех студентов, относящихся к этой категории.
Важные моменты:
Использование super:

В классе Student конструкция super(firstName, lastName, birthYear, address) вызывает конструктор родительского класса Human, и передает необходимые параметры, чтобы инициализировать общие свойства firstName, lastName, birthYear, и address.
Важно, что вызов super должен быть первым в конструкторе класса-наследника, иначе ошибки произойдут, потому что родительский конструктор не будет выполнен.
Наследование:
Класс Student наследует все методы и свойства от Human, добавляя свои собственные методы и свойства, такие как faculty, course, group, и recordBook.

Это мощный механизм JavaScript, который помогает организовывать код, делая его более удобным для повторного использования и поддержки.*/


//используется в классе-наследнике для вызова конструктора родительского класса. Она должна быть первой строкой в конструкторе класса-наследника. Давайте разберем её по частям:
//super передает аргументы (firstName, lastName, birthYear, address) в этот конструктор для инициализации свойств родительского класса.
//В конструкторе Human происходит присваивание переданных значений соответствующим свойствам:
//Это означает, что объект-наследник Student будет обладать этими свойствами сразу после вызова super.
//Без вызова super родительский конструктор не выполнится, а свойства firstName, lastName, birthYear, address не будут корректно инициализированы.
//Если наследующий класс (Student) добавляет свои свойства (например, faculty, course), super освобождает нас от необходимости переписывать код родительского конструктора.