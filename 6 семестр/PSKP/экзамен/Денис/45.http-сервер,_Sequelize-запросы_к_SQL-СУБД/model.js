/**
 * Модель Sequelize для таблицы FACULTY (задача 45).
 *
 * Model.init — описание полей и привязка к таблице.
 * field — имя колонки в БД (может отличаться от имени свойства в JS).
 * camelCase в JS ↔ UPPER_CASE в SQL.
 *
 * ОСОБЕННОСТЬ ЗАДАНИЯ (папка «Sequelize», модель):
 *   Описание таблицы FACULTY как Sequelize Model.
 * Где в коде:
 *   - Faculty.init({...}, { tableName: 'FACULTY' }) — маппинг JS ↔ SQL.
 */

const Sequelize = require('sequelize');
const Model = Sequelize.Model;

/** Класс Faculty наследует Sequelize Model */
class Faculty extends Model {}

/**
 * ORM(sequelize) — фабрика: инициализирует модель и возвращает её.
 * @param {Sequelize} sequelize — экземпляр подключения
 * @returns {{ Faculty: typeof Faculty }}
 */
function ORM(sequelize) {
    // [ОСОБЕННОСТЬ: Sequelize Model] описание таблицы FACULTY
    Faculty.init({
        // primaryKey — первичный ключ; field — колонка FACULTY в таблице
        faculty: { type: Sequelize.STRING(50), primaryKey: true, field: 'FACULTY' },
        faculty_name: { type: Sequelize.STRING(50), field: 'FACULTY_NAME' }
    }, {
        sequelize,              // экземпляр Sequelize
        modelName: 'Faculty',   // имя модели в коде
        tableName: 'FACULTY',   // имя таблицы в БД
        timestamps: false       // без createdAt/updatedAt
    });

    return { Faculty };
}

exports.ORM = ORM;
