// --- ОСНОВНЫЕ МАТЕМАТИЧЕСКИЕ ФУНКЦИИ ---

// Нахождение НОД двух чисел (Алгоритм Евклида)
const gcdTwoNumbers = (a, b) => {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b !== 0) {
        [a, b] = [b, a % b];
    }
    return a;
};

// Нахождение НОД трех чисел
const gcdThreeNumbers = (a, b, c) => gcdTwoNumbers(gcdTwoNumbers(a, b), c);

// Проверка числа на простоту
const isPrime = (num) => {
    if (num < 2) return false;
    if (num === 2) return true;
    if (num % 2 === 0) return false;
    for (let i = 3; i <= Math.sqrt(num); i += 2) {
        if (num % i === 0) return false;
    }
    return true;
};

// Поиск простых чисел в диапазоне
const findPrimesInRange = (start, end) => {
    const primes = [];
    for (let i = start; i <= end; i++) {
        if (isPrime(i)) primes.push(i);
    }
    return primes;
};

// Теоретическое количество простых чисел (n / ln n)
const theoreticalPrimeCount = (n) => {
    if (n <= 1) return 0;
    return n / Math.log(n);
};

// Каноническая форма числа (Разложение на множители)
const canonicalForm = (num) => {
    if (num < 2) return num.toString();
    let n = num;
    let factors = {};
    let d = 2;
    
    while (d * d <= n) {
        while (n % d === 0) {
            factors[d] = (factors[d] || 0) + 1;
            n /= d;
        }
        d++;
    }
    if (n > 1) factors[n] = (factors[n] || 0) + 1;

    return Object.entries(factors)
        .map(([base, exp]) => exp > 1 ? `${base}^${exp}` : base)
        .join(' * ');
};

// Функции для 3-й задачи (дублируют логику для соответствия вашим ID)
const countPrimesInRange3 = (start, end) => findPrimesInRange(start, end);
const theoreticalPrimeCount3 = (n) => theoreticalPrimeCount(n);

// Проверка конкатенации (Задача 5)
const checkConcatenatedNumberIsPrime5 = (m, n) => {
    const concatStr = m.toString() + n.toString();
    const concatNum = parseInt(concatStr, 10);
    return isPrime(concatNum);
};

// --- ЛОГИКА ПЕРЕКЛЮЧЕНИЯ ВКЛАДОК И ВЫЧИСЛЕНИЙ ДЛЯ ПЕРВОГО БЛОКА ---

document.addEventListener("DOMContentLoaded", () => {
    const operationButtons = document.querySelectorAll(".operations button");
    const inputs = {
        gcd2: document.getElementById("input-gcd2"),
        gcd3: document.getElementById("input-gcd3"),
        primes: document.getElementById("input-primes"),
    };

    let selectedOperation = "gcd2"; // по умолчанию

    operationButtons.forEach(button => {
        button.addEventListener("click", () => {
            selectedOperation = button.dataset.operation;
            // Показываем нужный блок инпутов, скрываем остальные
            for (const key in inputs) {
                if (inputs[key]) {
                    inputs[key].style.display = key === selectedOperation ? "block" : "none";
                }
            }
        });
    });

    document.getElementById("calculate").addEventListener("click", () => {
        const resultDiv = document.getElementById("result");
        let result = "";

        if (selectedOperation === "gcd2") {
            const a = parseInt(document.getElementById("gcd2-a").value);
            const b = parseInt(document.getElementById("gcd2-b").value);
            if (!isNaN(a) && !isNaN(b)) {
                result = `НОД(${a}, ${b}) = ${gcdTwoNumbers(a, b)}`;
            } else result = "Введите числа";
        } 
        else if (selectedOperation === "gcd3") {
            const a = parseInt(document.getElementById("gcd3-a").value);
            const b = parseInt(document.getElementById("gcd3-b").value);
            const c = parseInt(document.getElementById("gcd3-c").value);
            if (!isNaN(a) && !isNaN(b) && !isNaN(c)) {
                result = `НОД = ${gcdThreeNumbers(a, b, c)}`;
            } else result = "Введите 3 числа";
        } 
        else if (selectedOperation === "primes") {
            const start = parseInt(document.getElementById("primes-start").value);
            const end = parseInt(document.getElementById("primes-end").value);
            if (!isNaN(start) && !isNaN(end)) {
                const list = findPrimesInRange(start, end);
                result = `Найдено: ${list.length}`;
            } else result = "Введите диапазон";
        }

        resultDiv.textContent = result;
    });
});