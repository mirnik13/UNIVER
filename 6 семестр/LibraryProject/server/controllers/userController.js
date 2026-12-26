const fs = require('fs');
const path = require('path');
const uuid = require('uuid');
const ApiError = require('../error/ApiError');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const {
    validateRegistrationBody,
    validateLoginBody,
    validatePasswordStrength,
    normalizeEmail,
    isValidEmailFormat,
} = require('../utils/userValidation');
const prisma = new PrismaClient();

const generateJwt = (id, email, role, userName, avatarFile = null) => {
    return jwt.sign(
        { id, email, role, userName, avatar: avatarFile || null },
        process.env.SECRET_KEY,
        { expiresIn: '24h' }
    );
};

const AVATAR_EXT_ALLOWED = new Set(['.jpg', '.jpeg', '.png', '.webp']);

class UserController {
    async registration(req, res, next) {
        try {
            const { password, role } = req.body;
            const v = validateRegistrationBody(req.body);
            if (!v.ok) {
                return next(ApiError.badRequest(v.message));
            }
            const candidate = await prisma.users.findUnique({ where: { EMAIL: v.email } });
            if (candidate) {
                return next(ApiError.badRequest('Пользователь с таким email уже существует'));
            }
            const hashPassword = await bcrypt.hash(password, 5);
            const userRole = role === 'ADMIN' ? 'ADMIN' : 'USER';
            
            const user = await prisma.users.create({
                data: {
                    EMAIL: v.email,
                    pass: hashPassword,
                    USER_NAME: v.userName,
                    ACCESS_LEVEL: userRole
                }
            });
            const token = generateJwt(user.ID, user.EMAIL, user.ACCESS_LEVEL, user.USER_NAME, user.AVATAR_FILE);
            return res.json({ token });
        } catch (e) {
            next(ApiError.internal(e.message));
        }
    }

    async login(req, res, next) {
        try {
            const { password } = req.body;
            const v = validateLoginBody(req.body);
            if (!v.ok) {
                return next(ApiError.badRequest(v.message));
            }
            const user = await prisma.users.findUnique({ where: { EMAIL: v.email } });
            if (!user) {
                return next(ApiError.badRequest('Неверный email или пароль'));
            }
            let comparePassword = bcrypt.compareSync(password, user.pass);
            if (!comparePassword) {
                return next(ApiError.badRequest('Неверный email или пароль'));
            }
            const token = generateJwt(user.ID, user.EMAIL, user.ACCESS_LEVEL, user.USER_NAME, user.AVATAR_FILE);
            return res.json({ token });
        } catch (e) {
            next(ApiError.internal(e.message));
        }
    }

    async check(req, res, next) {
        try {
            const u = await prisma.users.findUnique({ where: { ID: req.user.id } });
            if (!u) {
                return next(ApiError.badRequest('Пользователь не найден'));
            }
            const token = generateJwt(u.ID, u.EMAIL, u.ACCESS_LEVEL, u.USER_NAME, u.AVATAR_FILE);
            return res.json({ token });
        } catch (e) {
            next(ApiError.internal(e.message));
        }
    }

    /** PATCH /users/profile — имя, email, пароль и/или файл аватара (поле avatar). */
    async updateProfile(req, res, next) {
        try {
            const userId = req.user.id;
            const body = req.body || {};
            const userName = body.userName;
            const email = body.email;
            const password = body.password;

            const current = await prisma.users.findUnique({ where: { ID: userId } });
            if (!current) {
                return next(ApiError.badRequest('Пользователь не найден'));
            }

            const data = {};
            if (userName !== undefined && userName !== null) {
                const name = String(userName).trim().slice(0, 20);
                if (!name) return next(ApiError.badRequest('Имя не может быть пустым'));
                data.USER_NAME = name;
            }
            if (email !== undefined && email !== null) {
                const em = normalizeEmail(email);
                if (!em) return next(ApiError.badRequest('Email не может быть пустым'));
                if (!isValidEmailFormat(em)) {
                    return next(ApiError.badRequest('Некорректный формат email'));
                }
                const taken = await prisma.users.findFirst({
                    where: { EMAIL: em, NOT: { ID: userId } },
                });
                if (taken) return next(ApiError.badRequest('Пользователь с таким email уже существует'));
                data.EMAIL = em;
            }
            if (password !== undefined && password !== null && String(password).length > 0) {
                const pwdErr = validatePasswordStrength(password);
                if (pwdErr) return next(ApiError.badRequest(pwdErr));
                data.pass = await bcrypt.hash(String(password), 5);
            }

            if (req.files && req.files.avatar) {
                const file = req.files.avatar;
                const rawExt = path.extname(file.name || '').toLowerCase();
                if (!AVATAR_EXT_ALLOWED.has(rawExt)) {
                    return next(ApiError.badRequest('Аватар: допустимы JPG, PNG или WebP'));
                }
                const useExt = rawExt === '.jpeg' ? '.jpg' : rawExt;
                const maxBytes = 2 * 1024 * 1024;
                if (file.size > maxBytes) {
                    return next(ApiError.badRequest('Размер аватара не более 2 МБ'));
                }
                const fileName = uuid.v4() + useExt;
                const staticDir = path.resolve(__dirname, '..', 'static');
                await file.mv(path.join(staticDir, fileName));
                if (current.AVATAR_FILE) {
                    const oldName = path.basename(String(current.AVATAR_FILE));
                    const oldPath = path.join(staticDir, oldName);
                    try {
                        if (oldPath.startsWith(staticDir) && fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
                    } catch (_) {
                        /* ignore */
                    }
                }
                data.AVATAR_FILE = fileName;
            }

            if (Object.keys(data).length === 0) {
                return next(ApiError.badRequest('Нет данных для обновления'));
            }

            const user = await prisma.users.update({
                where: { ID: userId },
                data,
            });
            const token = generateJwt(user.ID, user.EMAIL, user.ACCESS_LEVEL, user.USER_NAME, user.AVATAR_FILE);
            return res.json({ token });
        } catch (e) {
            next(ApiError.internal(e.message));
        }
    }

    /** GET /users — список пользователей для админ-панели (без паролей). */
    async getAllUsers(req, res, next) {
        try {
            const list = await prisma.users.findMany({
                select: {
                    ID: true,
                    EMAIL: true,
                    USER_NAME: true,
                    ACCESS_LEVEL: true,
                    DATA_CREATE: true,
                },
                orderBy: { ID: 'asc' },
            });
            return res.json(list);
        } catch (e) {
            next(ApiError.internal(e.message));
        }
    }

    /** DELETE /users/:id — удаление пользователя (ADMIN, не себя). */
    async deleteUser(req, res, next) {
        try {
            const id = parseInt(req.params.id, 10);
            if (!id) return next(ApiError.badRequest('Некорректный ID'));
            if (id === req.user.id) {
                return next(ApiError.badRequest('Нельзя удалить свою учётную запись'));
            }
            const target = await prisma.users.findUnique({ where: { ID: id } });
            if (!target) return next(ApiError.badRequest('Пользователь не найден'));
            await prisma.users.delete({ where: { ID: id } });
            return res.json({ message: 'Пользователь удалён', id });
        } catch (e) {
            next(ApiError.internal(e.message));
        }
    }
}

module.exports = new UserController();

