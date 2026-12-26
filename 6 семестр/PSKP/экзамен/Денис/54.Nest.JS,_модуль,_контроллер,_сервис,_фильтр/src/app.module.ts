/**
 * Корневой модуль NestJS (задача 54).
 *
 * @Module — декоратор, объявляющий модуль приложения.
 * controllers — классы, обрабатывающие HTTP-запросы.
 * providers — сервисы (бизнес-логика), внедряются через DI (Dependency Injection).
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «NestJS модуль»):
 *   @Module связывает контроллер и сервис (DI).
 * Где в коде:
 *   - controllers: [AppController], providers: [AppService].
 */

import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';

// [ОСОБЕННОСТЬ: NestJS Module] регистрация контроллера и сервиса
@Module({
    controllers: [AppController],
    providers: [AppService],
})
export class AppModule {}
