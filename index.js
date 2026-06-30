require('dotenv').config();
const express = require('express');
const cors = require('cors');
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

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Auth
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

// WhatsApp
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

// Knowledge Base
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

        const existingCompany = (await db.query('SELECT id FROM knowledge_base WHERE user_id = @userId AND doc_type = @doc_type', { userId: req.userId, doc_type: 'company' }))[0];
        if (existingCompany) {
            await db.run('UPDATE knowledge_base SET content = @content WHERE id = @id', { content: company, id: existingCompany.id });
        } else {
            await db.run('INSERT INTO knowledge_base (user_id, doc_type, content) VALUES (@userId, @doc_type, @content)', { userId: req.userId, doc_type: 'company', content: company });
        }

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

// Settings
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
        const { botName, systemPrompt, welcomeMessage, maxHistoryPerUser } = req.body;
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

// Stats
app.get('/api/stats', async (req, res) => {
    try {
        const totalUsers = (await db.query('SELECT COUNT(*) as count FROM users'))[0]?.count || 0;
        const totalMessages = (await db.query('SELECT COUNT(*) as count FROM messages_log'))[0]?.count || 0;
        const totalActiveWA = (await db.query('SELECT COUNT(*) as count FROM whatsapp_sessions WHERE status = @status', { status: 'connected' }))[0]?.count || 0;

        res.json({ totalUsers, totalMessages, totalActiveWA });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
});

// User Profile
app.get('/api/user/me', authMiddleware, async (req, res) => {
    try {
        const user = (await db.query('SELECT id, email, subscription_plan, created_at FROM users WHERE id = @userId', { userId: req.userId }))[0];
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json({ id: user.id, email: user.email, plan: user.subscription_plan, created_at: user.created_at });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch profile' });
    }
});

// Payment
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

// Logs
app.get('/api/logs', authMiddleware, async (req, res) => {
    try {
        const { search = '', page = 1, limit = 50 } = req.query;

        let whereClauses = ['user_id = @userId'];
        let params = { userId: req.userId };

        if (search) {
            whereClauses.push('(sender_number LIKE @search OR content LIKE @search2)');
            params.search = `%${search}%`;
            params.search2 = `%${search}%`;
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
