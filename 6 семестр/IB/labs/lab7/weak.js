/*const crypto = require('crypto');
// Запуск: node --openssl-legacy-provider script.js

// 1. Пары полуслабых ключей (из таблицы 5.4 методички)
const semiWeakPairs = [
    {
        k1: Buffer.from([0x01, 0xFE, 0x01, 0xFE, 0x01, 0xFE, 0x01, 0xFE]),
        k2: Buffer.from([0xFE, 0x01, 0xFE, 0x01, 0xFE, 0x01, 0xFE, 0x01])
    },
    {
        k1: Buffer.from([0x1F, 0xE0, 0x1F, 0xE0, 0x0E, 0xF1, 0x0E, 0xF1]),
        k2: Buffer.from([0xE0, 0x1F, 0xE0, 0x1F, 0xF1, 0x0E, 0xF1, 0x0E])
    },
    {
        k1: Buffer.from([0x01, 0xE0, 0x01, 0xE0, 0x01, 0xF1, 0x01, 0xF1]),
        k2: Buffer.from([0xE0, 0x01, 0xE0, 0x01, 0xF1, 0x01, 0xF1, 0x01])
    }
];

// Функция шифрования
function encrypt(data, key) {
    const cipher = crypto.createCipheriv('des-ecb', key, null);
    cipher.setAutoPadding(false); // Длина входных данных должна быть кратна 8
    return Buffer.concat([cipher.update(data), cipher.final()]);
}

// Функция подсчета разницы в битах
function getBitDifferencePercentage(buf1, buf2) {
    let diffBits = 0;
    const length = Math.min(buf1.length, buf2.length);
    for (let i = 0; i < length; i++) {
        const xor = buf1[i] ^ buf2[i];
        diffBits += xor.toString(2).split('1').length - 1;
    }
    return (diffBits / (length * 8)) * 100;
}

// Текст длиной 16 байт (кратно 8 для работы без padding)
const plainText = Buffer.from('Miron Nikita1234fkksdfkldsfkslkfjsdflksm'); 

console.log('--- ИССЛЕДОВАНИЕ ПОЛУСЛАБЫХ КЛЮЧЕЙ DES ---');
console.log('Исходная строка:', plainText.toString());
console.log('------------------------------------------------------');

semiWeakPairs.forEach((pair, index) => {
    console.log(`Тест пары №${index + 1}:`);
    console.log(`K1: ${pair.k1.toString('hex').toUpperCase()}`);
    console.log(`K2: ${pair.k2.toString('hex').toUpperCase()}`);

    // Шаг 1: Шифруем первым ключом из пары
    const step1 = encrypt(plainText, pair.k1);
    
    // Шаг 2: Шифруем результат ВТОРЫМ ключом из пары
    const step2 = encrypt(step1, pair.k2);

    // Считаем разницу между оригиналом и итогом (должно быть 0%)
    const diff = getBitDifferencePercentage(plainText, step2);

    console.log(`> Шифртекст после K1: ${step1.toString('hex').toUpperCase()}`);
    console.log(`> Результат после K2: ${step2.toString('hex').toUpperCase()}`);
    console.log(`> Разница с оригиналом: ${diff.toFixed(2)}%`);

    if (diff === 0) {
        console.log('СВОЙСТВО ПОДТВЕРЖДЕНО: E_K2(E_K1(M)) = M');
    }
    console.log('------------------------------------------------------');
});

// Дополнительный тест: что будет, если взять КЛЮЧИ ИЗ РАЗНЫХ ПАР?
console.log('Тест НЕВЕРНОЙ пары (K1 из пары №1 + K2 из пары №2):');
const wrongStep = encrypt(encrypt(plainText, semiWeakPairs[0].k1), semiWeakPairs[1].k2);
const wrongDiff = getBitDifferencePercentage(plainText, wrongStep);
console.log(`> Разница с оригиналом: ${wrongDiff.toFixed(2)}%`);
console.log('(Разница большая, так как ключи не являются парой)');*/
const crypto = require('crypto');
// Запуск: node --openssl-legacy-provider script.js

// 1. Слабые ключи (из методички)
const weakKeys = [
    Buffer.from([0x01, 0x01, 0x01, 0x01, 0x01, 0x01, 0x01, 0x01]),
    Buffer.from([0x1F, 0x1F, 0x1F, 0x1F, 0x0E, 0x0E, 0x0E, 0x0E]),
    Buffer.from([0xE0, 0xE0, 0xE0, 0xE0, 0xF1, 0xF1, 0xF1, 0xF1]),
    Buffer.from([0xFE, 0xFE, 0xFE, 0xFE, 0xFE, 0xFE, 0xFE, 0xFE])
];

// Функция шифрования (возвращает Buffer для точности сравнения)
function encrypt(data, key) {
    const cipher = crypto.createCipheriv('des-ecb', key, null);
    // Отключаем padding, чтобы длина всегда была кратна 8 байтам (для "Мирон Никита" подходит)
    cipher.setAutoPadding(false); 
    return Buffer.concat([cipher.update(data), cipher.final()]);
}

// Функция подсчета разницы в битах между двумя буферами
function getBitDifferencePercentage(buf1, buf2) {
    let diffBits = 0;
    const length = Math.min(buf1.length, buf2.length);

    for (let i = 0; i < length; i++) {
        const xor = buf1[i] ^ buf2[i]; // Находим различающиеся биты
        diffBits += xor.toString(2).split('1').length - 1;
    }

    const totalBits = length * 8;
    return (diffBits / totalBits) * 100;
}

// Исходные данные (ровно 16 байт для работы без padding)
const plainText = Buffer.from('Miron Nikita1234'); 

console.log('--- ТЕСТ СЛАБЫХ КЛЮЧЕЙ DES ---');
console.log('Исходная строка:', plainText.toString());
console.log('---------------------------------------------');

weakKeys.forEach((key, index) => {
    console.log(`Тест ключа №${index + 1} (${key.toString('hex')}):`);

    // Шаг 1: Зашифровали один раз
    const encryptedOnce = encrypt(plainText, key);
    
    // Шаг 2: Зашифровали результат ЕЩЕ РАЗ тем же ключом
    const encryptedTwice = encrypt(encryptedOnce, key);

    // Шаг 3: Сравниваем ОРИГИНАЛ и ДВОЙНОЕ шифрование
    // Для слабого ключа разница должна быть 0%
    const diff = getBitDifferencePercentage(plainText, encryptedTwice);

    console.log(`> Шифртекст (1 раз): ${encryptedOnce.toString('hex').toUpperCase()}`);
    console.log(`> Шифртекст (2 раза): ${encryptedTwice.toString('hex').toUpperCase()}`);
    console.log(`> Разница с оригиналом: ${diff.toFixed(2)}%`);
    
    if (diff === 0) {
        console.log('СВОЙСТВО ПОДТВЕРЖДЕНО: Ключ слабый (E(E(M)) = M)');
    }
    console.log('---------------------------------------------');
});

// ДЛЯ СРАВНЕНИЯ: Обычный (не слабый) ключ
const normalKey = Buffer.from([0x01, 0x23, 0x45, 0x67, 0x89, 0xAB, 0xCD, 0xEF]);
console.log('Тест ОБЫЧНОГО ключа (0123456789ABCDEF):');
const normEncOnce = encrypt(plainText, normalKey);
const normEncTwice = encrypt(normEncOnce, normalKey);
const normDiff = getBitDifferencePercentage(plainText, normEncTwice);
console.log(`> Разница с оригиналом: ${normDiff.toFixed(2)}%`);
console.log('(Разница большая, так как ключ не обладает свойством слабости)');