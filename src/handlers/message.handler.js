const callAI = require('../services/ai.service');
const { clearMemory, getMemory, saveMemory } = require('../memory/memory.service');
const { isFirstChat, getBotSettings } = require('../memory/memory.service'); // Will be refactored to use DB soon

const db = require('../database/db.service');
async function handleMessage(message, userId) {

    try {

        if (
            message.fromMe ||
            message.from ===
            'status@broadcast'
        ) {
            return;
        }

        const sender = message.from.split('@')[0];
        const text = message.body?.trim();

        if (!text) return;

        console.log(`📩 ${userId}:${sender}: ${text}`);

        // COMMANDS
        if (text === '/ping') {
            await message.reply('🏓 Pong!');
            return;
        }

        if (text === '/clear') {
            await clearMemory(userId, sender); // Pass userId
            await message.reply('🧹 Memory berhasil dihapus.');
            return;
        }

        // FIRST CHAT
        const isFirst = await isFirstChat(userId, sender);
        if (isFirst) {
            const botSettings = await getBotSettings(userId);
            let welcomeMsg = botSettings.welcome_message || `👋 Halo kak, selamat datang!\n\nSaya CS Assistant yang siap membantu 😊`;

            await message.reply(welcomeMsg);
        }

        // TYPING
        const chat = await message.getChat();
        await chat.sendStateTyping();

        // AI
        const response = await callAI(userId, sender, text); // Pass userId and sender
        await message.reply(response);

    } catch (error) {

        console.log(
            'MESSAGE ERROR:',
            error.message
        );
    }
}

module.exports = handleMessage;