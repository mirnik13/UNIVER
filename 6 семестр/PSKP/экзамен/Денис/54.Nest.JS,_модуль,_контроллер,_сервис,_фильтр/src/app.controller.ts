/**
 * Контроллер NestJS (задача 54).
 *
 * @Controller('api') — базовый путь всех маршрутов: /api/...
 * @Get('ping') — GET /api/ping
 * @All('ping') — все остальные методы на /api/ping → 405
 *
 * // [ОСОБЕННОСТЬ: Exception Filter] фильтр на уровне контроллера
@UseFilters(HttpExceptionFilter) — глобальный для контроллера фильтр исключений.
 * DI: AppService внедряется через constructor.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «NestJS контроллер + фильтр»):
 *   @Controller + @UseFilters(HttpExceptionFilter).
 * Где в коде:
 *   - @Get('ping') — маршрут; @UseFilters — подключение фильтра ошибок.
 */

import {
    All,
    Controller,
    Get,
    MethodNotAllowedException,
    NotFoundException,
    UseFilters,
} from '@nestjs/common';
import { AppService } from './app.service';
import { HttpExceptionFilter } from './http-exception.filter';

@Controller('api')
@UseFilters(HttpExceptionFilter)
export class AppController {
    /** private readonly — сервис доступен только внутри класса */
    constructor(private readonly appService: AppService) {}

    /** GET /api/ping — единственный разрешённый метод для ping */
    @Get('ping')
    ping() {
        return this.appService.ping();
    }

    /** Любой другой HTTP-метод на /api/ping → 405 */
    @All('ping')
    pingMethodNotAllowed() {
        throw new MethodNotAllowedException();
    }

    /** GET /api/error — демо выброса NotFoundException для теста фильтра */
    @Get('error')
    error() {
        throw new NotFoundException('Demo error');
    }

    @All('error')
    errorMethodNotAllowed() {
        throw new MethodNotAllowedException();
    }
}
