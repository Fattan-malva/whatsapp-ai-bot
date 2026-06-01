// const { Client, LocalAuth } = require('whatsapp-web.js');
// const qrcode = require('qrcode-terminal');
const express = require('express');
const cors = require('cors');
const fs = require('fs-extra');
const path = require('path');

const handleMessage = require('./src/handlers/message.handler');
const cleanupOldMemories = require('./src/utils/cleanup');
const whatsappService = require('./src/services/whatsapp.service');

const app = express();
const PORT = process.env.PORT || 3000;

// SSE Clients
let sseClients = [];

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// API: WhatsApp Connection
app.post('/api/whatsapp/connect', async (req, res) => {
    try {
        const result = await whatsappService.connect(handleMessage);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/whatsapp/disconnect', async (req, res) => {
    try {
        const result = await whatsappService.disconnect();
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/whatsapp/status', (req, res) => {
    res.json(whatsappService.getStatus());
});

// SSE Endpoint for Real-time Updates
app.get('/api/events', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    const clientId = Date.now();
    const newClient = { id: clientId, res };
    sseClients.push(newClient);

    console.log(`SSE Client connected: ${clientId}. Total clients: ${sseClients.length}`);

    req.on('close', () => {
        sseClients = sseClients.filter(client => client.id !== clientId);
        console.log(`SSE Client disconnected: ${clientId}. Total clients: ${sseClients.length}`);
    });
});

// Listen to WhatsApp Service events and push to SSE clients
whatsappService.on('statusChange', (status) => {
    const data = JSON.stringify({ event: 'statusChange', status: status, qr: whatsappService.qrCode });
    sseClients.forEach(client => client.res.write(`data: ${data}\n\n`));
});

whatsappService.on('messageReceived', async () => {
    // When a message is received, we can trigger a stats update
    const data = JSON.stringify({ event: 'statsUpdate' });
    sseClients.forEach(client => client.res.write(`data: ${data}\n\n`));
});

// API: Knowledge Base
// ...existing code...

app.get('/api/knowledge', async (req, res) => {
    try {
        const companyData = await fs.readFile(path.join(__dirname, 'src/data/company.txt'), 'utf8');
        const productData = await fs.readFile(path.join(__dirname, 'src/data/product.txt'), 'utf8');
        res.json({ company: companyData, product: productData });
    } catch (error) {
        res.status(500).json({ error: 'Failed to read knowledge base' });
    }
});

app.post('/api/knowledge', async (req, res) => {
    try {
        const { company, product } = req.body;
        await fs.writeFile(path.join(__dirname, 'src/data/company.txt'), company);
        await fs.writeFile(path.join(__dirname, 'src/data/product.txt'), product);
        res.json({ message: 'Knowledge base updated successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update knowledge base' });
    }
});

// API: Settings
app.get('/api/settings', async (req, res) => {
    try {
        const settings = await fs.readJson(path.join(__dirname, 'settings.json'));
        res.json(settings);
    } catch (error) {
        res.status(500).json({ error: 'Failed to read settings' });
    }
});

app.post('/api/settings', async (req, res) => {
    try {
        const settings = req.body;
        await fs.writeJson(path.join(__dirname, 'settings.json'), settings, { spaces: 4 });
        res.json({ message: 'Settings updated successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update settings' });
    }
});

// API: Stats
app.get('/api/stats', async (req, res) => {
    try {
        const memoriesDir = path.join(__dirname, 'memories');
        const files = await fs.readdir(memoriesDir);
        const jsonFiles = files.filter(f => f.endsWith('.json'));
        
        let totalMessages = 0;
        for (const file of jsonFiles) {
            try {
                const memory = await fs.readJson(path.join(memoriesDir, file));
                if (memory.history && Array.isArray(memory.history)) {
                    totalMessages += memory.history.length;
                }
            } catch (e) {
                console.error(`Error reading memory file ${file}:`, e);
            }
        }
        
        res.json({
            totalUsers: jsonFiles.length,
            totalMessages: totalMessages,
            avgResponseTime: '1.2s', // Still placeholder as timestamps aren't stored
            botStatus: 'Online',
            uptime: process.uptime(),
            charts: {
                traffic: [31, 40, 28, 51, 42, 109, 100], // Placeholder until timestamps are populated
                responseTime: [1.2, 1.1, 1.5, 1.0, 1.3, 1.1, 1.2] // Placeholder
            }
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Admin Dashboard running at http://localhost:${PORT}`);
});