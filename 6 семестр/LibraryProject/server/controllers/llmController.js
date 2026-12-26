const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const axios = require('axios');
const ApiError = require('../error/ApiError');

/**
 * Лимиты под локальные модели с n_ctx 4096 (LM Studio: n_keep не должен превышать n_ctx).
 * Кириллица даёт ~1.3–2 токена на символ — берём запас по символам.
 */
const BOOK_TEXT_EXCERPT_MAX = 900;
const DESCRIPTION_MAX = 700;
const SYSTEM_PROMPT_MAX = 500;
/** Верхняя граница символов во всём user-сообщении после сборки (шаблон + данные). */
const USER_MESSAGE_MAX_CHARS = 2200;
/** Ответ саммари не должен съедать весь KV под 4k контекст. */
const SUMMARY_MAX_TOKENS = 512;

function settingsToMap(rows) {
    const config = {};
    rows.forEach((s) => {
        config[s.SETTING_KEY] = s.SETTING_VALUE;
    });
    return config;
}

function normalizeLlmApiUrl(rawUrl) {
    const fallback = 'http://host.docker.internal:1234/v1/chat/completions';
    if (!rawUrl || !String(rawUrl).trim()) return fallback;
    const url = String(rawUrl).trim();
    return url
        .replace('http://localhost:', 'http://host.docker.internal:')
        .replace('https://localhost:', 'http://host.docker.internal:')
        .replace('http://127.0.0.1:', 'http://host.docker.internal:')
        .replace('https://127.0.0.1:', 'http://host.docker.internal:');
}

/**
 * Читает до BOOK_TEXT_EXCERPT_MAX символов из файла книги в static.
 * Для .fb2 убирает XML-теги. При ошибке возвращает пустую строку (fallback на описание).
 */
function readBookFileExcerpt(book) {
    if (!book.BOOK_FILE) {
        console.log('[LLM] Символов из файла книги (успешно считано): 0 (файл не указан)');
        return { excerpt: '', charsRead: 0 };
    }
    const filePath = path.resolve(__dirname, '..', 'static', book.BOOK_FILE);
    try {
        if (!fs.existsSync(filePath)) {
            console.log('[LLM] Символов из файла книги (успешно считано): 0 (файл не найден на диске)');
            return { excerpt: '', charsRead: 0 };
        }
        const buffer = fs.readFileSync(filePath);
        let text = buffer.toString('utf8');
        const ext = path.extname(book.BOOK_FILE).toLowerCase();
        if (ext === '.fb2') {
            text = text.replace(/<[^>]+>/g, ' ');
            text = text.replace(/\s+/g, ' ').trim();
        }
        const excerpt = text.slice(0, BOOK_TEXT_EXCERPT_MAX);
        const charsRead = excerpt.length;
        console.log(`[LLM] Символов из файла книги (успешно считано): ${charsRead}`);
        return { excerpt, charsRead };
    } catch (err) {
        console.error('[LLM] Ошибка чтения файла книги (используем только описание):', err.message);
        console.log('[LLM] Символов из файла книги (успешно считано): 0');
        return { excerpt: '', charsRead: 0 };
    }
}

function clampSystemPrompt(text) {
    const t = String(text || '').trim();
    if (t.length <= SYSTEM_PROMPT_MAX) return t;
    return `${t.slice(0, SYSTEM_PROMPT_MAX)}…`;
}

/** Укладываем user-промпт в лимит символов (грубая защита от n_ctx 4096 в LM Studio). */
function buildSummaryUserMessage(title, description, excerpt) {
    const intro =
        'Задача: по данным ниже напиши краткое содержание книги на русском (5–10 предложений).\n\n';
    let t = String(title || 'Без названия').trim().slice(0, 200);
    let desc = String(description || '').trim();
    let ex = String(excerpt || '').trim();

    for (let i = 0; i < 48; i++) {
        const core = ex
            ? `Название: ${t}\nОписание: ${desc}\n\nОтрывок из текста:\n${ex}`
            : `Название: ${t}\nОписание: ${desc}`;
        const user = `${intro}${core}`;
        if (user.length <= USER_MESSAGE_MAX_CHARS) return user;

        if (ex.length > 80) ex = `${ex.slice(0, Math.floor(ex.length * 0.5))}…`;
        else if (desc.length > 60) desc = `${desc.slice(0, Math.floor(desc.length * 0.5))}…`;
        else if (t.length > 24) t = `${t.slice(0, 24)}…`;
        else {
            const maxCore = Math.max(0, USER_MESSAGE_MAX_CHARS - intro.length - 1);
            return `${intro}${core.slice(0, maxCore)}…`;
        }
    }
    const core = ex
        ? `Название: ${t}\nОписание: ${desc}\n\nОтрывок из текста:\n${ex}`
        : `Название: ${t}\nОписание: ${desc}`;
    return `${intro}${core}`.slice(0, USER_MESSAGE_MAX_CHARS);
}

class LlmController {
    async generateSummary(req, res, next) {
        try {
            const rawId = (req.body && req.body.bookId) ?? req.query?.bookId;
            const id = parseInt(String(rawId), 10);
            if (!Number.isInteger(id) || id < 1) {
                return next(ApiError.badRequest('Некорректный bookId'));
            }

            const book = await prisma.books.findUnique({ where: { ID: id } });
            if (!book) return next(ApiError.badRequest('Книга не найдена'));

            const { excerpt } = readBookFileExcerpt(book);
            let description = (book.BOOK_DESCRIPTION || 'Нет описания').replace(/\0/g, '');
            if (description.length > DESCRIPTION_MAX) {
                description = `${description.slice(0, DESCRIPTION_MAX)}…`;
            }

            const dbSettings = await prisma.system_settings.findMany({
                where: {
                    SETTING_KEY: { in: ['LLM_API_URL', 'LLM_MODEL', 'LLM_API_KEY', 'LLM_SYSTEM_PROMPT'] },
                },
            });
            const config = settingsToMap(dbSettings);

            const apiUrl = normalizeLlmApiUrl(config['LLM_API_URL']);
            const model = config['LLM_MODEL'] || 'local-model';
            const apiKey = config['LLM_API_KEY'] || 'lm-studio';
            const systemRaw =
                config['LLM_SYSTEM_PROMPT']?.trim() ||
                'Ты профессиональный литературный критик. Пиши краткое содержание книги на русском языке.';
            const systemContent = clampSystemPrompt(systemRaw);
            const title = String(book.BOOK_NAME || 'Без названия').replace(/\0/g, '').slice(0, 200);
            const safeExcerpt = excerpt.replace(/\0/g, '').trim();
            const userContent = buildSummaryUserMessage(title, description, safeExcerpt);

            console.log(
                `[LLM] generateSummary URL=${apiUrl} userChars≈${userContent.length} systemChars≈${systemContent.length}`,
            );
            const response = await axios.post(
                apiUrl,
                {
                    model,
                    messages: [
                        { role: 'system', content: systemContent },
                        { role: 'user', content: userContent },
                    ],
                    temperature: 0.5,
                    max_tokens: SUMMARY_MAX_TOKENS,
                },
                {
                    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
                    timeout: 120000,
                }
            );

            const summaryText = response.data?.choices?.[0]?.message?.content;
            if (summaryText == null || summaryText === '') {
                return next(
                    ApiError.internal('Пустой ответ от модели ИИ. Проверьте модель и URL в настройках.')
                );
            }
            return res.json({ summary: summaryText });
        } catch (e) {
            if (axios.isAxiosError(e)) {
                const status = e.response?.status;
                const detail =
                    typeof e.response?.data === 'string'
                        ? e.response.data
                        : JSON.stringify(e.response?.data || {}).slice(0, 500);
                const msg =
                    status === 400 || status === 413
                        ? `ИИ отклонил запрос (часто — слишком длинный контекст или неверная модель). ${detail || e.message}`
                        : status
                          ? `Ошибка обращения к ИИ (HTTP ${status}). ${detail || e.message}`
                          : `Не удалось связаться с ИИ (${e.code || 'сеть'}). Проверьте, что LM Studio запущен и URL в админке верный.`;
                console.error('[LLM] generateSummary upstream:', status, detail || e.message);
                return next(ApiError.internal(msg));
            }
            next(ApiError.internal(e.message));
        }
    }

    async semanticSearch(req, res, next) {
        try {
            const query = String(req.body?.query || '').trim();
            if (!query) return next(ApiError.badRequest('Введите поисковый запрос'));

            const books = await prisma.books.findMany({
                select: { ID: true, BOOK_NAME: true },
                orderBy: { ID: 'asc' },
            });
            if (!books.length) return res.json({ ids: [] });

            const dbSettings = await prisma.system_settings.findMany({
                where: { SETTING_KEY: { in: ['LLM_API_URL', 'LLM_SYSTEM_PROMPT', 'LLM_MODEL', 'LLM_API_KEY'] } },
            });
            const config = settingsToMap(dbSettings);

            const apiUrl = config['LLM_API_URL'] || 'http://host.docker.internal:1234/v1/chat/completions';
            const model = config['LLM_MODEL'] || 'local-model';
            const systemPrompt = config['LLM_SYSTEM_PROMPT'] || 'Ты помощник библиотекаря. Подбирай релевантные книги по смыслу.';
            const apiKey = config['LLM_API_KEY'] || 'lm-studio';

            const catalog = books.map((b) => `${b.ID}: ${b.BOOK_NAME}`).join('\n');
            const llmResponse = await axios.post(apiUrl, {
                model,
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: `Запрос: "${query}".\nКниги:\n${catalog}\nВерни только JSON-массив ID, например [5,2,10].` },
                ],
                temperature: 0.2,
                max_tokens: 300,
            }, {
                headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
                timeout: 60000,
            });

            const raw = String(llmResponse.data?.choices?.[0]?.message?.content || '').trim();
            let ids = [];
            try {
                ids = JSON.parse(raw);
            } catch (_) {
                const match = raw.match(/\[[\s\S]*\]/);
                if (match) ids = JSON.parse(match[0]);
            }

            if (!Array.isArray(ids)) ids = [];
            const valid = new Set(books.map((b) => b.ID));
            const normalized = ids.map((v) => Number(v)).filter((v) => Number.isInteger(v) && valid.has(v));

            return res.json({ ids: normalized });
        } catch (e) {
            return next(ApiError.internal(e.message));
        }
    }

    async updateSettings(req, res, next) {
        try {
            const { apiUrl, systemPrompt, model, apiKey } = req.body || {};

            const upsertSetting = (key, value, description) =>
                prisma.system_settings.upsert({
                    where: { SETTING_KEY: key },
                    update: { SETTING_VALUE: String(value), DESCRIPTION: description },
                    create: { SETTING_KEY: key, SETTING_VALUE: String(value), DESCRIPTION: description },
                });

            if (apiUrl !== undefined) await upsertSetting('LLM_API_URL', apiUrl, 'URL API');
            if (systemPrompt !== undefined) await upsertSetting('LLM_SYSTEM_PROMPT', systemPrompt, 'Системный промпт');
            if (model !== undefined) await upsertSetting('LLM_MODEL', model, 'Модель');
            if (apiKey !== undefined) await upsertSetting('LLM_API_KEY', apiKey, 'API-ключ / Bearer для LLM');

            return res.json({ message: 'Настройки ИИ сохранены' });
        } catch (e) {
            return next(ApiError.internal(e.message));
        }
    }

    async getSettings(req, res, next) {
        try {
            const rows = await prisma.system_settings.findMany({
                where: { SETTING_KEY: { in: ['LLM_API_URL', 'LLM_SYSTEM_PROMPT', 'LLM_MODEL', 'LLM_API_KEY'] } },
            });
            return res.json(rows);
        } catch (e) {
            return next(ApiError.internal(e.message));
        }
    }
}

module.exports = new LlmController();