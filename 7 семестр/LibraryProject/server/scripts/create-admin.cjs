require('dotenv').config();
const bcrypt = require('bcrypt');
const prisma = require('../db');
const { validateRegistrationBody } = require('../utils/userValidation');
(async () => {
    const body = { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD, userName: process.env.ADMIN_NAME || 'Администратор' };
    const validated = validateRegistrationBody(body);
    if (!validated.ok) throw new Error(validated.message + ' Задайте ADMIN_EMAIL и ADMIN_PASSWORD в окружении.');
    const existing = await prisma.users.findUnique({ where: { EMAIL: validated.email } });
    if (existing) throw new Error('Пользователь уже существует; автоматическая смена роли или пароля запрещена.');
    await prisma.users.create({ data: { EMAIL: validated.email, USER_NAME: validated.userName, pass: await bcrypt.hash(body.password, 10), ACCESS_LEVEL: 'ADMIN' } });
    console.log('Администратор создан.');
})().catch(e => { console.error(e.message); process.exitCode = 1; }).finally(() => prisma.$disconnect());
