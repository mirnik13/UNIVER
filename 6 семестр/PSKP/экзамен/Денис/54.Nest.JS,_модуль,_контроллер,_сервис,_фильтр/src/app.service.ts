/**
 * Сервис NestJS (задача 54).
 *
 * @Injectable() — класс можно внедрять в контроллеры и другие сервисы.
 * Содержит бизнес-логику, отделённую от HTTP-слоя (контроллера).
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «NestJS сервис»):
 *   Бизнес-логика в @Injectable сервисе.
 * Где в коде:
 *   - ping() — метод сервиса, вызывается из контроллера.
 */

import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
    /** Простой health-check endpoint */
    // [ОСОБЕННОСТЬ: NestJS сервис] бизнес-логика, отделённая от HTTP
    ping() {
        return { ok: true };
    }
}
