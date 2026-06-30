const { Client, LocalAuth } = require('whatsapp-web.js');
const fs = require('fs-extra');
const path = require('path');
const EventEmitter = require('events');
const db = require('../database/db.service');

class WhatsAppService extends EventEmitter {
    constructor() {
        super();
        this.clients = new Map();
        this.status = new Map();
        this.qrCodes = new Map();
        this.authDir = path.join(__dirname, '../../.wwebjs_auth');
    }

    async connect(userId, messageHandler) {
        if (this.clients.has(userId)) {
            return { status: 'already_connecting_or_connected', userId };
        }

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

        client.on('ready', async () => {
            this.status.set(userId, 'connected');
            this.qrCodes.delete(userId);
            this.emit('statusChange', { userId, status: 'connected' });
            // Save to DB
            try {
                await db.run(
                    'IF EXISTS (SELECT 1 FROM whatsapp_sessions WHERE user_id = @userId) UPDATE whatsapp_sessions SET status = @status, last_seen = GETDATE() WHERE user_id = @userId ELSE INSERT INTO whatsapp_sessions (user_id, status, last_seen) VALUES (@userId, @status, GETDATE())',
                    { userId, status: 'connected' }
                );
            } catch (e) {
                console.error('Failed to save WA session to DB:', e);
            }
        });

        client.on('disconnected', async () => {
            this.cleanupClient(userId);
            this.emit('statusChange', { userId, status: 'disconnected' });
            // Save to DB
            try {
                await db.run(
                    'IF EXISTS (SELECT 1 FROM whatsapp_sessions WHERE user_id = @userId) UPDATE whatsapp_sessions SET status = @status WHERE user_id = @userId ELSE INSERT INTO whatsapp_sessions (user_id, status) VALUES (@userId, @status)',
                    { userId, status: 'disconnected' }
                );
            } catch (e) {
                console.error('Failed to save WA session to DB:', e);
            }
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

        // Save to DB
        try {
            await db.run(
                'IF EXISTS (SELECT 1 FROM whatsapp_sessions WHERE user_id = @userId) UPDATE whatsapp_sessions SET status = @status WHERE user_id = @userId ELSE INSERT INTO whatsapp_sessions (user_id, status) VALUES (@userId, @status)',
                { userId, status: 'disconnected' }
            );
        } catch (e) {
            console.error('Failed to save WA session to DB:', e);
        }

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
