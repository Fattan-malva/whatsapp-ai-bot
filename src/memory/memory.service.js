const db = require('../database/db.service');

const inMemoryCache = new Map(); // Store memory in a Map for faster access

async function getBotSettings(userId) {
    const settings = (await db.query('SELECT * FROM bot_settings WHERE user_id = @userId', { userId }))[0];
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

    const history = await db.query(
        'SELECT msg_role, content, created_at FROM messages_log WHERE user_id = @userId AND sender_number = @sender ORDER BY created_at ASC',
        { userId, sender }
    );

    const memory = { history: history || [] };
    inMemoryCache.set(cacheKey, memory);
    return memory;
}

async function saveMemory(userId, sender, newEntry) {
    const botSettings = await getBotSettings(userId);
    const MAX_HISTORY_PER_USER = botSettings.max_history;

    // Add timestamp to the new entry
    newEntry.created_at = new Date().toISOString();

    // Save to DB
    await db.run(
        'INSERT INTO messages_log (user_id, sender_number, msg_role, content, created_at) VALUES (@userId, @sender, @msg_role, @content, @created_at)',
        { userId, sender, msg_role: newEntry.msg_role, content: newEntry.content, created_at: newEntry.created_at }
    );

    // Load current memory to check history length and trim if necessary
    let memory = await loadMemory(userId, sender);
    if (memory.history.length > MAX_HISTORY_PER_USER) {
        // Delete oldest messages from DB
        const oldestMessagesToDelete = memory.history.slice(0, memory.history.length - MAX_HISTORY_PER_USER);
        for (const entry of oldestMessagesToDelete) {
            await db.run('DELETE FROM messages_log WHERE user_id = @userId AND sender_number = @sender AND created_at = @created_at AND content = @content', { userId, sender, created_at: entry.created_at, content: entry.content });
        }

        // Reload memory after deletion
        memory = await loadMemory(userId, sender);
    }

    inMemoryCache.set(`${userId}-${sender}`, memory); // Update cache
}

async function clearMemory(userId, sender) {
    await db.run('DELETE FROM messages_log WHERE user_id = @userId AND sender_number = @sender', { userId, sender });
    inMemoryCache.delete(`${userId}-${sender}`); // Clear from cache
    console.log(`Memory for user ${userId}, sender ${sender} cleared.`);
}

async function isFirstChat(userId, sender) {
    const messages = (await db.query('SELECT COUNT(*) as count FROM messages_log WHERE user_id = @userId AND sender_number = @sender', { userId, sender }))[0];
    return messages.count === 0;
}

module.exports = {
    getBotSettings,
    loadMemory,
    saveMemory,
    clearMemory,
    isFirstChat
};
