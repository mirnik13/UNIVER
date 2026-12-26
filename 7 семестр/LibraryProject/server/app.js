
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fileUpload = require('express-fileupload');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');

const prisma = require('./db');

const router = require('./routes/index');
const errorHandler = require('./middleware/ErrorHandlingMiddleware');

const app = express();
const PORT = process.env.PORT || 5000;

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods:["GET", "POST"]
    }
});

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

app.use((req, res, next) => {
    if (/\.(pdf|epub|fb2)$/i.test(req.path)) {
        return res.status(404).json({ message: 'Используйте API для доступа к файлу книги' });
    }
    next();
});

/** Lab 10: для статических файлов разрешён только GET (и HEAD). */
const STATIC_FILE = /\.(css|js|json|xml|png|jpe?g|gif|ico|html|mp4|docx|webp)$/i;
app.use((req, res, next) => {
    if (STATIC_FILE.test(req.path) && !['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
        return res.status(405).send('Method not supported');
    }
    next();
});

app.use(express.static(path.resolve(__dirname, 'static')));
app.use(fileUpload({
    limits: { fileSize: 50 * 1024 * 1024 }, 
    abortOnLimit: true
}));

app.use('/api', router);
app.get('/health', async (req, res) => { try { await prisma.$queryRaw`SELECT 1`; res.json({ status: 'ok' }); } catch { res.status(503).json({ status: 'unavailable' }); } });
app.use(errorHandler);

io.on('connection', (socket) => {
    console.log('Пользователь подключился по WS:', socket.id);
    socket.on('join_book_room', (bookId) => {
        if (Number.isSafeInteger(Number(bookId)) && Number(bookId) > 0) socket.join(`book_${Number(bookId)}`);
    });
    socket.on('disconnect', () => {
        console.log('Пользователь отключился:', socket.id);
    });
});
app.set('io', io);

const initSettings = async () => {
    try {
        console.log(' Проверка сетевых настроек ИИ...');

        // Критично для Docker: всегда принудительно держим адрес LM Studio на host.docker.internal
        const lmStudioUrl = 'http://host.docker.internal:1234/v1/chat/completions';
        await prisma.system_settings.upsert({
            where: { SETTING_KEY: 'LLM_API_URL' },
            update: {},
            create: {
                SETTING_KEY: 'LLM_API_URL',
                SETTING_VALUE: lmStudioUrl,
                DESCRIPTION: 'URL API для LM Studio из Docker-контейнера',
            },
        });

        // Остальные дефолтные настройки также поддерживаем через upsert
        const defaults = [
            { key: 'LLM_API_KEY', value: 'lm-studio', description: 'API key для LLM (если требуется)' },
            { key: 'LLM_MODEL', value: 'local-model', description: 'Имя модели по умолчанию' },
            {
                key: 'LLM_SYSTEM_PROMPT',
                value: 'Ты литературный критик. Напиши краткое саммари книги на русском языке.',
                description: 'Системный промпт ИИ',
            },
        ];

        for (const s of defaults) {
            await prisma.system_settings.upsert({
                where: { SETTING_KEY: s.key },
                update: {},
                create: { SETTING_KEY: s.key, SETTING_VALUE: s.value, DESCRIPTION: s.description },
            });
        }

        console.log('Настройки ИИ проверены; сохранённые значения не изменены');
    } catch (e) {
        console.error(' Ошибка инициализации настроек:', e);
    }
};

if (!process.env.SECRET_KEY || process.env.SECRET_KEY.length < 32) throw new Error('SECRET_KEY должен содержать не менее 32 символов');

const start = async () => {
    try {
        await initSettings(); // Запускаем ПЕРЕД listen
        server.listen(PORT, () => {
            console.log(` Сервер запущен на порту ${PORT}`);
        });
    } catch (e) {
        console.log(e);
    }
};

start();
process.on('SIGTERM', () => server.close(async () => { await prisma.$disconnect(); process.exit(0); }));
