const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const fs = require('fs-extra');
const path = require('path');
const EventEmitter = require('events');

class WhatsAppService extends EventEmitter {
    constructor() {
        super();
        this.client = null;
        this.qrCode = null;
        this.status = 'disconnected'; // 'disconnected', 'connecting', 'qr_ready', 'connected'
        this.authPath = path.join(__dirname, '../../.wwebjs_auth');
    }

    async connect(messageHandler) {
        if (this.client) {
            return { status: 'already_connecting_or_connected' };
        }

        this.status = 'connecting';
        this.emit('statusChange', this.status);
        this.client = new Client({
            authStrategy: new LocalAuth({
                clientId: 'wa-ai-bot'
            }),
            puppeteer: {
                headless: true,
                args: ['--no-sandbox', '--disable-setuid-sandbox']
            }
        });

        this.client.on('qr', (qr) => {
            this.qrCode = qr;
            this.status = 'qr_ready';
            this.emit('statusChange', this.status);
            console.log('QR Code received, ready for scan');
        });

        this.client.on('ready', () => {
            this.status = 'connected';
            this.qrCode = null;
            this.emit('statusChange', this.status);
            console.log('WhatsApp Client is ready!');
        });

        this.client.on('authenticated', () => {
            console.log('Authenticated successfully');
        });

        this.client.on('auth_failure', (msg) => {
            console.error('Authentication failure:', msg);
            this.status = 'disconnected';
            this.emit('statusChange', this.status);
        });

        this.client.on('disconnected', () => {
            this.status = 'disconnected';
            this.client = null;
            this.qrCode = null;
            this.emit('statusChange', this.status);
            console.log('WhatsApp Client disconnected');
        });

        this.client.on('message', async (message) => {
            this.emit('messageReceived', message);
            await messageHandler(message);
        });

        // Jalankan initialize di background (tanpa await)
        this.client.initialize().catch(error => {
            console.error('Initialization error:', error);
            this.status = 'disconnected';
            this.emit('statusChange', this.status);
            this.client = null;
        });

        return { status: 'connecting' };
    }

    async disconnect() {
        if (this.client) {
            try {
                await this.client.destroy();
            } catch (e) {
                console.error('Error destroying client:', e);
            }
        }
        
        this.status = 'disconnected';
        this.emit('statusChange', this.status);
        this.client = null;
        this.qrCode = null;

        // Delete session folder
        try {
            await fs.remove(this.authPath);
            console.log('Session folder deleted');
        } catch (e) {
            console.error('Error deleting session folder:', e);
        }

        return { status: 'disconnected' };
    }

    getStatus() {
        return {
            status: this.status,
            qr: this.qrCode
        };
    }
}

module.exports = new WhatsAppService();
