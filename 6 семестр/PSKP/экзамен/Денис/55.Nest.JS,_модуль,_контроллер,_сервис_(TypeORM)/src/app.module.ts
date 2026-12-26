/**
 * Модуль NestJS с TypeORM (задача 55).
 *
 * TypeOrmModule.forRoot — глобальное подключение к БД MSSQL.
 * TypeOrmModule.forFeature([Faculty]) — регистрация репозитория для entity Faculty.
 *
 * synchronize: false — не создавать/менять схему автоматически (продакшен-режим).
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «NestJS + TypeORM модуль»):
 *   TypeOrmModule.forRoot + forFeature(Faculty).
 * Где в коде:
 *   - TypeOrmModule — подключение ORM к БД MNV.
 */

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Faculty } from './faculty.entity';
import { FacultyController } from './faculty.controller';
import { FacultyService } from './faculty.service';

@Module({
    imports: [
        // [ОСОБЕННОСТЬ: TypeORM] подключение к MSSQL
        TypeOrmModule.forRoot({
            type: 'mssql',
            host: 'localhost',
            port: 1433,
            username: 'sa',
            password: '1111',
            database: 'MNV',
            options: { encrypt: false, trustServerCertificate: true },
            entities: [Faculty],
            synchronize: false,
        }),
        TypeOrmModule.forFeature([Faculty]),
    ],
    controllers: [FacultyController],
    providers: [FacultyService],
})
export class AppModule {}
