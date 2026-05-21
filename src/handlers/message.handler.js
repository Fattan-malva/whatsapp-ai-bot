const callAI =
    require('../services/ai.service');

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

            await message.reply(
                `👋 Halo kak, selamat datang!

                Saya CS Assistant yang siap membantu 😊

                📌 Menu Bantuan:
                • Ketik pertanyaan langsung
                • /ping → cek bot
                • /clear → hapus memory chat

                Contoh:
                • jam operasional
                • daftar produk
                • alamat kantor

                Silakan tanyakan apa yang ingin kakak ketahui 🙏`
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