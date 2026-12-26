/**
 * Exception Filter NestJS (задача 54).
 *
 * // [ОСОБЕННОСТЬ: Exception Filter] перехват HTTP-ошибок
@Catch(HttpException) — перехватывает только HttpException и наследников.
 * ExceptionFilter — интерфейс для кастомной обработки ошибок.
 *
 * Без фильтра Nest отдаёт свой формат; фильтр — единый JSON: { statusCode, message }.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «NestJS фильтр»):
 *   Глобальная обработка HttpException.
 * Где в коде:
 *   - @Catch(HttpException) + catch() — единый JSON-формат ошибок.
 */

import {
    ArgumentsHost,
    Catch,
    ExceptionFilter,
    HttpException,
} from '@nestjs/common';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
    /**
     * @param exception — выброшенное исключение (NotFoundException, MethodNotAllowedException...)
     * @param host — контекст выполнения (HTTP, WebSocket, RPC)
     */
    catch(exception: HttpException, host: ArgumentsHost) {
        const ctx = host.switchToHttp();       // переключение на HTTP-контекст
        const response = ctx.getResponse();    // Express Response
        const status = exception.getStatus();  // 404, 405, 400...
        const message = exception.message;

        response.status(status).json({
            statusCode: status,
            message,
        });
    }
}
