/**
 * Bootstrap NestJS + TypeORM (задача 55).
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «NestJS + TypeORM»):
 *   Bootstrap с подключением TypeORM к MSSQL.
 */

import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    await app.listen(5000);
    console.log('http://localhost:5000/api/faculties');
}

bootstrap();
