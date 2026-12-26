/**
 * Точка входа NestJS (задача 54).
 *
 * ts-node/register — компиляция TypeScript на лету без отдельной сборки.
 * Подключает main.ts, который создаёт Nest-приложение.
 *
 * Запуск: node start.js
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «NestJS», запуск):
 *   Скрипт запуска скомпилированного NestJS.
 */

require('ts-node/register');
require('./src/main.ts');
