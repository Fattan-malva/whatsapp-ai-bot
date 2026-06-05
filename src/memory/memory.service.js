const db = require('../database/db.service');

const inMemoryCache = new Map(); // Store memory in a Map for faster access

async function getBotSettings(userId) {
    const settings = db.query('SELECT * FROM bot_settings WHERE user_id = ?', [userId])[0];
    if (!settings) {
        // Default settings if not found
        return {
            bot_name: 'My AI Bot',
            system_prompt: 'You are a helpful assistant.',
            welcome_message: 'Halo kak! Ada yang bisa kami bantu?',
            max_history: 20
        };
    }
    return settings;
}

async function loadMemory(userId, sender) {
    const cacheKey = `${userId}-${sender}`;
    if (inMemoryCache.has(cacheKey)) {
        return inMemoryCache.get(cacheKey);
    }

    const history = db.query(
        'SELECT role, content, timestamp FROM messages_log WHERE user_id = ? AND sender_number = ? ORDER BY timestamp ASC',
        [userId, sender]
    );

    const memory = { history: history || [] };
    inMemoryCache.set(cacheKey, memory);
    return memory;
}

async function saveMemory(userId, sender, newEntry) {
    const botSettings = await getBotSettings(userId);
    const MAX_HISTORY_PER_USER = botSettings.max_history;

    // Add timestamp to the new entry
    newEntry.timestamp = new Date().toISOString();

    // Save to DB
    db.run(
        'INSERT INTO messages_log (user_id, sender_number, role, content, timestamp) VALUES (?, ?, ?, ?, ?)',
        [userId, sender, newEntry.role, newEntry.content, newEntry.timestamp]
    );

    // Load current memory to check history length and trim if necessary
    let memory = await loadMemory(userId, sender);
    if (memory.history.length > MAX_HISTORY_PER_USER) {
        // Delete oldest messages from DB
        const oldestMessagesToDelete = memory.history.slice(0, memory.history.length - MAX_HISTORY_PER_USER);
        oldestMessagesToDelete.forEach(entry => {
            db.run('DELETE FROM messages_log WHERE user_id = ? AND sender_number = ? AND timestamp = ? AND content = ?', [userId, sender, entry.timestamp, entry.content]);
        });

        // Reload memory after deletion
        memory = await loadMemory(userId, sender);
    }

    inMemoryCache.set(`${userId}-${sender}`, memory); // Update cache
}

async function clearMemory(userId, sender) {
    db.run('DELETE FROM messages_log WHERE user_id = ? AND sender_number = ?', [userId, sender]);
    inMemoryCache.delete(`${userId}-${sender}`); // Clear from cache
    console.log(`Memory for user ${userId}, sender ${sender} cleared.`);
}

async function isFirstChat(userId, sender) {
    const messages = db.query('SELECT COUNT(*) as count FROM messages_log WHERE user_id = ? AND sender_number = ?', [userId, sender])[0];
    return messages.count === 0;
}

module.exports = {
    getBotSettings,
    loadMemory,
    saveMemory,
    clearMemory,
    isFirstChat
};