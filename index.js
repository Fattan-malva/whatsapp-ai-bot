const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

const handleMessage = require('./src/handlers/message.handler');
const cleanupOldMemories = require('./src/utils/cleanup');

const client = new Client({
    authStrategy: new LocalAuth({
        clientId: 'wa-ai-bot'
    }),

    puppeteer: {
        headless: true,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox'
        ]
    }
});

// QR
client.on('qr', (qr) => {
    console.log('\n📱 Scan QR:\n');

    qrcode.generate(qr, {
        small: true
    });
});

// READY
client.on('ready', () => {

    console.log('✅ WhatsApp Bot Ready!');

    setInterval(
        cleanupOldMemories,
        24 * 60 * 60 * 1000
    );
});

// MESSAGE
client.on('message', async (message) => {
    await handleMessage(message);
});

// START
client.initialize();