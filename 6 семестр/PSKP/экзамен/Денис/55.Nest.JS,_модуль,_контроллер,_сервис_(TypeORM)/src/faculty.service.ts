/**
 * Сервис работы с факультетами через TypeORM (задача 55).
 *
 * @InjectRepository(Faculty) — внедрение репозитория TypeORM.
 * Repository<T> — CRUD-методы: find, create, save, update, delete.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «NestJS сервис + TypeORM»):
 *   Repository<Faculty> — CRUD через TypeORM.
 * Где в коде:
 *   - facultyRepository.find/create/save/update/delete.
 */

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Faculty } from './faculty.entity';

@Injectable()
export class FacultyService {
    constructor(
        @InjectRepository(Faculty)
        private readonly facultyRepository: Repository<Faculty>,
    ) {}

    /** SELECT * FROM FACULTY */
    findAll() {
        // [ОСОБЕННОСТЬ: TypeORM find] SELECT через Repository
        return this.facultyRepository.find();
    }

    /** INSERT — create создаёт entity, save сохраняет в БД */
    create(body: { faculty: string; facultyName: string }) {
        const row = this.facultyRepository.create(body);
        return this.facultyRepository.save(row);
    }

    /** UPDATE + SELECT обновлённой записи */
    async update(body: { faculty: string; facultyName: string }) {
        await this.facultyRepository.update({ faculty: body.faculty }, body);
        return this.facultyRepository.findOneBy({ faculty: body.faculty });
    }

    /** DELETE с предварительной проверкой существования */
    async remove(id: string) {
        const row = await this.facultyRepository.findOneBy({ faculty: id });
        if (!row) {
            throw new NotFoundException('Not found');
        }
        await this.facultyRepository.delete({ faculty: id });
        return row;
    }
}
