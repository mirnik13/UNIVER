/**
 * Контроллер CRUD для факультетов (задача 55).
 *
 * REST API:
 *   GET    /api/faculties       — список
 *   POST   /api/faculties       — создание
 *   PUT    /api/faculties       — обновление
 *   DELETE /api/faculties/:id   — удаление
 *
 * @Body() — декоратор: тело запроса автоматически парсится в объект.
 * @Param('id') — route-параметр из URL.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «NestJS контроллер + TypeORM»):
 *   REST CRUD /api/faculties через FacultyService.
 */

import {
    All,
    BadRequestException,
    Body,
    Controller,
    Delete,
    Get,
    MethodNotAllowedException,
    Param,
    Post,
    Put,
} from '@nestjs/common';
import { FacultyService } from './faculty.service';

// [ОСОБЕННОСТЬ: NestJS контроллер] REST-маршруты /api/faculties
@Controller('api/faculties')
export class FacultyController {
    constructor(private readonly facultyService: FacultyService) {}

    @Get()
    findAll() {
        return this.facultyService.findAll();
    }

    @Post()
    create(@Body() body: { faculty?: string; facultyName?: string }) {
        if (!body?.faculty || !body?.facultyName) {
            throw new BadRequestException();
        }
        return this.facultyService.create(body as { faculty: string; facultyName: string });
    }

    @Put()
    update(@Body() body: { faculty?: string; facultyName?: string }) {
        if (!body?.faculty || !body?.facultyName) {
            throw new BadRequestException();
        }
        return this.facultyService.update(body as { faculty: string; facultyName: string });
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.facultyService.remove(id);
    }

    /** Неподдерживаемые методы на /api/faculties → 405 */
    @All()
    methodNotAllowed() {
        throw new MethodNotAllowedException();
    }
}
