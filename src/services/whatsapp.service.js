const { Client, LocalAuth } = require('whatsapp-web.js');
const fs = require('fs-extra');
const path = require('path');
const EventEmitter = require('events');

class WhatsAppService extends EventEmitter {
    constructor() {
        super();
        this.clients = new Map(); // Key: userId
        this.status = new Map();  // Key: userId
        this.qrCodes = new Map(); // Key: userId
        this.authDir = path.join(__dirname, '../../.wwebjs_auth');
    }

    async connect(userId, messageHandler) {
        if (this.clients.has(userId)) {
            return { status: 'already_connecting_or_connected', userId };
        }

        const userAuthPath = path.join(this.authDir, `user_${userId}`);

        const client = new Client({
            authStrategy: new LocalAuth({
                clientId: `user_${userId}`,
                dataPath: this.authDir
            }),
            puppeteer: {
                headless: true,
                args: ['--no-sandbox', '--disable-setuid-sandbox']
            }
        });

        this.clients.set(userId, client);
        this.status.set(userId, 'connecting');
        this.emit('statusChange', { userId, status: 'connecting' });

        client.on('qr', (qr) => {
            console.log(`QR code received for user ${userId}`);
            this.qrCodes.set(userId, qr);
            this.status.set(userId, 'qr_ready');
            this.emit('statusChange', { userId, status: 'qr_ready', qr });
        });

        client.on('ready', () => {
            this.status.set(userId, 'connected');
            this.qrCodes.delete(userId);
            this.emit('statusChange', { userId, status: 'connected' });
        });

        client.on('disconnected', () => {
            this.cleanupClient(userId);
            this.emit('statusChange', { userId, status: 'disconnected' });
        });

        client.on('message', async (message) => {
            this.emit('messageReceived', { userId, message });
            await messageHandler(message, userId);
        });

        await client.initialize().catch(err => {
            console.error(`Init error for user ${userId}:`, err);
            this.cleanupClient(userId);
        });

        return { status: 'connecting', userId };
    }

    async disconnect(userId) {
        const client = this.clients.get(userId);
        if (client) {
            try {
                await client.destroy();
            } catch (e) {
                console.error(`Error destroying client for ${userId}:`, e);
            }
        }

        this.cleanupClient(userId);

        // Remove auth folder for user
        const userAuthPath = path.join(this.authDir, `session-user_${userId}`);
        await fs.remove(userAuthPath).catch(console.error);

        this.emit('statusChange', { userId, status: 'disconnected' });
        return { status: 'disconnected', userId };
    }

    cleanupClient(userId) {
        this.clients.delete(userId);
        this.status.set(userId, 'disconnected');
        this.qrCodes.delete(userId);
    }

    getStatus(userId) {
        return {
            status: this.status.get(userId) || 'disconnected',
            qr: this.qrCodes.get(userId) || null
        };
    }
}

module.exports = new WhatsAppService();
