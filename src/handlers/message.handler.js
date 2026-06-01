const callAI =
    require('../services/ai.service');
const fs = require('fs-extra');
const path = require('path');

const {
    clearMemory,
    isFirstChat
} = require('../memory/memory.service');

async function handleMessage(message) {

    try {

        if (
            message.fromMe ||
            message.from ===
            'status@broadcast'
        ) {
            return;
        }

        const sender =
            message.from.split('@')[0];

        const text =
            message.body?.trim();

        if (!text) return;

        console.log(
            `📩 ${sender}: ${text}`
        );

        // COMMAND
        if (text === '/ping') {

            await message.reply(
                '🏓 Pong!'
            );

            return;
        }

        if (text === '/clear') {

            await clearMemory(sender);

            await message.reply(
                '🧹 Memory berhasil dihapus.'
            );

            return;
        }

        // FIRST CHAT
        if (isFirstChat(sender)) {
            let welcomeMsg = `👋 Halo kak, selamat datang!\n\nSaya CS Assistant yang siap membantu 😊`;
            try {
                const settings = await fs.readJson(path.join(__dirname, '../../settings.json'));
                welcomeMsg = settings.welcomeMessage || welcomeMsg;
            } catch (e) {
                console.log('Error reading settings for welcome message');
            }

            await message.reply(
                welcomeMsg
            );
        }

        // TYPING
        const chat =
            await message.getChat();

        await chat.sendStateTyping();

        // AI
        const response =
            await callAI(
                sender,
                text
            );

        await message.reply(response);

    } catch (error) {

        console.log(
            'MESSAGE ERROR:',
            error.message
        );
    }
}

module.exports = handleMessage;