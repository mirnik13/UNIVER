/**
 * Entity TypeORM (задача 55).
 *
 * @Entity — класс маппится на таблицу FACULTY.
 * @PrimaryColumn / @Column — соответствие колонкам БД.
 * name — имя колонки в SQL; свойство класса — camelCase в TypeScript.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «TypeORM Entity»):
 *   @Entity — маппинг класса Faculty на таблицу FACULTY.
 */

import { Entity, Column, PrimaryColumn } from 'typeorm';

// [ОСОБЕННОСТЬ: TypeORM Entity] таблица FACULTY
@Entity({ name: 'FACULTY' })
export class Faculty {
    @PrimaryColumn({ name: 'FACULTY', type: 'char', length: 10 })
    faculty: string;

    @Column({ name: 'FACULTY_NAME', type: 'varchar', length: 50, nullable: true })
    facultyName: string;
}
