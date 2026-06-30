// const { Client, LocalAuth } = require('whatsapp-web.js');
// const qrcode = require('qrcode-terminal');
const express = require('express');
const cors = require('cors');
const fs = require('fs-extra');
const path = require('path');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || 'sk_test_dummy');

const db = require('./src/database/db.service');
const authService = require('./src/services/auth.service');
const authMiddleware = require('./src/utils/auth.middleware');
const paymentService = require('./src/services/payment.service');
const handleMessage = require('./src/handlers/message.handler');
const whatsappService = require('./src/services/whatsapp.service');

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize Database
(async () => {
    try {
        await db.init();
        console.log('✅ Database initialized');

        app.listen(PORT, () => {
            console.log(`🚀 Admin Dashboard running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('❌ Failed to initialize database:', error);
        process.exit(1);
    }
})();

// SSE Clients
let sseClients = [];

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Auth Routes
app.post('/api/auth/signup', async (req, res) => {
    try {
        const { email, password } = req.body;
        const result = await authService.signup(email, password);
        res.json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const result = await authService.login(email, password);
        res.json(result);
    } catch (error) {
        res.status(401).json({ error: error.message });
    }
});

// Protected API Routes
app.post('/api/whatsapp/connect', authMiddleware, async (req, res) => {
    try {
        const result = await whatsappService.connect(req.userId, handleMessage);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/whatsapp/disconnect', authMiddleware, async (req, res) => {
    try {
        const result = await whatsappService.disconnect(req.userId);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/whatsapp/status', authMiddleware, (req, res) => {
    res.json(whatsappService.getStatus(req.userId));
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
whatsappService.on('statusChange', ({ userId, status, qr }) => {
    const data = JSON.stringify({ event: 'statusChange', userId, status, qr: qr || null });
    sseClients.forEach(client => client.res.write(`data: ${data}\n\n`));
});

whatsappService.on('messageReceived', async ({ userId, message }) => {
    const data = JSON.stringify({ event: 'statsUpdate', userId });
    sseClients.forEach(client => client.res.write(`data: ${data}\n\n`));
});

// API: Knowledge Base (user-scoped)
app.get('/api/knowledge', authMiddleware, async (req, res) => {
    try {
        const company = (await db.query('SELECT content FROM knowledge_base WHERE user_id = @userId AND doc_type = @doc_type', { userId: req.userId, doc_type: 'company' }))[0];
        const product = (await db.query('SELECT content FROM knowledge_base WHERE user_id = @userId AND doc_type = @doc_type', { userId: req.userId, doc_type: 'product' }))[0];
        res.json({
            company: company?.content || '',
            product: product?.content || ''
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to read knowledge base' });
    }
});

app.post('/api/knowledge', authMiddleware, async (req, res) => {
    try {
        const { company, product } = req.body;

        // Upsert company
        const existingCompany = (await db.query('SELECT id FROM knowledge_base WHERE user_id = @userId AND doc_type = @doc_type', { userId: req.userId, doc_type: 'company' }))[0];
        if (existingCompany) {
            await db.run('UPDATE knowledge_base SET content = @content WHERE id = @id', { content: company, id: existingCompany.id });
        } else {
            await db.run('INSERT INTO knowledge_base (user_id, doc_type, content) VALUES (@userId, @doc_type, @content)', { userId: req.userId, doc_type: 'company', content: company });
        }

        // Upsert product
        const existingProduct = (await db.query('SELECT id FROM knowledge_base WHERE user_id = @userId AND doc_type = @doc_type', { userId: req.userId, doc_type: 'product' }))[0];
        if (existingProduct) {
            await db.run('UPDATE knowledge_base SET content = @content WHERE id = @id', { content: product, id: existingProduct.id });
        } else {
            await db.run('INSERT INTO knowledge_base (user_id, doc_type, content) VALUES (@userId, @doc_type, @content)', { userId: req.userId, doc_type: 'product', content: product });
        }

        res.json({ message: 'Knowledge base updated successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update knowledge base' });
    }
});

// API: Settings (user-scoped)
app.get('/api/settings', authMiddleware, async (req, res) => {
    try {
        const settings = (await db.query('SELECT * FROM bot_settings WHERE user_id = @userId', { userId: req.userId }))[0];
        if (!settings) {
            return res.json({
                bot_name: 'My AI Bot',
                system_prompt: 'You are a helpful assistant.',
                welcome_message: 'Halo kak! Ada yang bisa kami bantu?',
                max_history: 20
            });
        }
        res.json(settings);
    } catch (error) {
        res.status(500).json({ error: 'Failed to read settings' });
    }
});

app.post('/api/settings', authMiddleware, async (req, res) => {
    try {
        const { botName, systemPrompt, welcomeMessage, maxHistoryPerUser, creativity, autoSave, notifications, soundAlerts } = req.body;
        const bot_name = botName || req.body.bot_name;
        const system_prompt = systemPrompt || req.body.system_prompt;
        const welcome_message = welcomeMessage || req.body.welcome_message;
        const max_history = maxHistoryPerUser || req.body.max_history;

        const existing = (await db.query('SELECT user_id FROM bot_settings WHERE user_id = @userId', { userId: req.userId }))[0];
        if (existing) {
            await db.run('UPDATE bot_settings SET bot_name = @bot_name, system_prompt = @system_prompt, welcome_message = @welcome_message, max_history = @max_history WHERE user_id = @userId',
                { bot_name, system_prompt, welcome_message, max_history, userId: req.userId });
        } else {
            await db.run('INSERT INTO bot_settings (user_id, bot_name, system_prompt, welcome_message, max_history) VALUES (@userId, @bot_name, @system_prompt, @welcome_message, @max_history)',
                { userId: req.userId, bot_name, system_prompt, welcome_message, max_history });
        }
        res.json({ message: 'Settings updated successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update settings' });
    }
});

// API: Stats (admin overview — global stats)
app.get('/api/stats', async (req, res) => {
    try {
        const totalUsers = (await db.query('SELECT COUNT(*) as count FROM users'))[0]?.count || 0;
        const totalMessages = (await db.query('SELECT COUNT(*) as count FROM messages_log'))[0]?.count || 0;
        const totalActiveWA = (await db.query('SELECT COUNT(*) as count FROM whatsapp_sessions WHERE status = @status', { status: 'connected' }))[0]?.count || 0;

        res.json({
            totalUsers,
            totalMessages,
            totalActiveWA,
            botStatus: 'Online',
            uptime: process.uptime(),
            charts: {
                traffic: [31, 40, 28, 51, 42, 109, 100],
                responseTime: [1.2, 1.1, 1.5, 1.0, 1.3, 1.1, 1.2]
            }
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
});

// API: Stats - Traffic data
app.get('/api/stats/traffic', async (req, res) => {
    try {
        const range = req.query.range || '30d';
        // In a real app, this would query actual data based on range
        // For demo, we'll return sample data
        const labels = ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'];
        const values = [12, 19, 3, 5, 2, 3, 9]; // Sample traffic data

        res.json({ labels, values });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch traffic data' });
    }
});

// API: Stats - Response time data
app.get('/api/stats/response-time', async (req, res) => {
    try {
        const range = req.query.range || '30d';
        // In a real app, this would query actual data based on range
        // For demo, we'll return sample data
        const labels = ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'];
        const values = [2.1, 1.8, 2.5, 1.9, 1.5, 2.2, 1.7]; // Sample response time in seconds

        res.json({ labels, values });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch response time data' });
    }
});

// API: Stats - Recent activity
app.get('/api/stats/recent-activity', async (req, res) => {
    try {
        // In a real app, this would fetch recent activities from logs
        // For demo, we'll return sample data
        const activities = [
            { type: 'message', preview: 'Hello! How can I help you today?', time: '10:30 AM', status: 'success' },
            { type: 'user-plus', preview: 'New user started conversation', time: '10:15 AM', status: 'success' },
            { type: 'message', preview: 'What are your business hours?', time: '10:00 AM', status: 'success' },
            { type: 'message', preview: 'Thank you for your help!', time: '9:45 AM', status: 'success' }
        ];

        res.json(activities);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch recent activity' });
    }
});

// API: User Profile
app.get('/api/user/me', authMiddleware, async (req, res) => {
    try {
        const user = (await db.query('SELECT id, email, subscription_plan, created_at FROM users WHERE id = @userId', { userId: req.userId }))[0];
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json({ id: user.id, email: user.email, plan: user.subscription_plan, created_at: user.created_at });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch profile' });
    }
});

// Payment Routes
app.post('/api/payment/checkout', authMiddleware, async (req, res) => {
    try {
        const { planId } = req.body;
        const result = await paymentService.createCheckoutSession(req.userId, planId);
        res.json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.post('/api/payment/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
    const sig = req.headers['stripe-signature'];
    try {
        const event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
        await paymentService.handleWebhook(event);
        res.json({ received: true });
    } catch (error) {
        res.status(400).json({ error: `Webhook error: ${error.message}` });
    }
});

app.get('/api/payment/portal', authMiddleware, async (req, res) => {
    try {
        const result = await paymentService.getPortalSession(req.userId);
        res.json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// API: Knowledge Base Suggestions
app.get('/api/knowledge/suggestions', authMiddleware, async (req, res) => {
    try {
        // In a real app, this would generate AI-based suggestions
        // For demo, we'll return static suggestions
        res.json({
            company: 'Welcome to WaBot AI! We help businesses automate customer service on WhatsApp with intelligent AI bots.',
            product: 'Our WhatsApp AI bot handles customer inquiries, provides product information, and processes orders 24/7.'
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to generate suggestions' });
    }
});

// API: Logs (user-scoped)
app.get('/api/logs', authMiddleware, async (req, res) => {
    try {
        const { search = '', status = 'all', date = 'all', page = 1, limit = 50 } = req.query;

        let whereClauses = ['user_id = @userId'];
        let params = { userId: req.userId };

        if (search) {
            whereClauses.push('(sender_number LIKE @search OR content LIKE @search2)');
            params.search = `%${search}%`;
            params.search2 = `%${search}%`;
        }

        const now = new Date();
        if (date === 'today') {
            const start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
            whereClauses.push('created_at >= @start');
            params.start = start;
        } else if (date === '7d') {
            const start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
            whereClauses.push('created_at >= @start');
            params.start = start;
        } else if (date === '30d') {
            const start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
            whereClauses.push('created_at >= @start');
            params.start = start;
        }

        const offset = (parseInt(page) - 1) * parseInt(limit);
        const where = whereClauses.join(' AND ');

        const totalResult = await db.query(`SELECT COUNT(*) as count FROM messages_log WHERE ${where}`, params);
        const total = totalResult[0]?.count || 0;

        params.limit = parseInt(limit);
        params.offset = offset;

        const rows = await db.query(
            `SELECT id, sender_number, msg_role, content, created_at FROM messages_log WHERE ${where} ORDER BY created_at DESC OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY`,
            params
        );

        const logs = rows.map(row => ({
            id: row.id,
            userName: row.sender_number || 'Unknown',
            phoneNumber: row.sender_number,
            message: row.content,
            direction: row.msg_role === 'assistant' ? 'outgoing' : 'incoming',
            status: 'success',
            timestamp: row.created_at
        }));

        res.json({ logs, total, page: parseInt(page), limit: parseInt(limit) });
    } catch (error) {
        console.error('Failed to fetch logs:', error);
        res.status(500).json({ error: 'Failed to fetch logs' });
    }
});

app.post('/api/logs/clear', authMiddleware, async (req, res) => {
    try {
        await db.run('DELETE FROM messages_log WHERE user_id = @userId', { userId: req.userId });
        res.json({ message: 'All logs cleared successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to clear logs' });
    }
});

app.get('/api/logs/export', authMiddleware, async (req, res) => {
    try {
        // In a real app, this would generate and return a CSV file
        // For demo, we'll return a URL to a sample CSV
        res.json({ url: '/sample-logs.csv' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to export logs' });
    }
});

// API: User Profile (already has GET, add PUT)
app.put('/api/user/me', authMiddleware, async (req, res) => {
    try {
        // In a real app, this would update the user's profile
        // For demo, we'll just return the updated data
        const { email } = req.body;
        // TODO: Actually update database
        res.json({ email: email || 'user@example.com' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update profile' });
    }
});

// API: Change Password
app.post('/api/user/change-password', authMiddleware, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        // In a real app, this would verify the current password and update to new one
        // For demo, we'll just return success if passwords are provided
        if (!currentPassword || !newPassword) {
            return res.status(400).json({ error: 'Current and new password are required' });
        }
        // TODO: Actually change password in database
        res.json({ message: 'Password changed successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to change password' });
    }
});
