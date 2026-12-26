/**
 * Bootstrap NestJS-приложения (задача 54).
 *
 * reflect-metadata — необходим для декораторов (@Controller, @Get и т.д.).
 * NestFactory.create(AppModule) — создаёт HTTP-сервер на Express/Fastify.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «NestJS модуль, контроллер, сервис, фильтр»):
 *   Точка входа NestJS-приложения.
 * Где в коде:
 *   - NestFactory.create(AppModule) — сборка DI-контейнера.
 */

import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
    // [ОСОБЕННОСТЬ: NestJS bootstrap] создание приложения из модуля
    const app = await NestFactory.create(AppModule);
    await app.listen(5000);
    console.log('http://localhost:5000/api/ping');
}

bootstrap();
