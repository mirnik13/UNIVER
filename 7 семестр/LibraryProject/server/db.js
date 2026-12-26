// Один пул соединений на процесс.
const { PrismaClient } = require('@prisma/client');
module.exports = new PrismaClient();
