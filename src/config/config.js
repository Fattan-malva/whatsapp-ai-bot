require('dotenv').config();

module.exports = {
    aiProvider: (process.env.AI_PROVIDER || 'google').toLowerCase(),

    google: {
        apiKey: process.env.GOOGLE_API_KEY,
        model: process.env.GOOGLE_MODEL || 'gemini-2.5-flash'
    },

    router9: {
        apiKey: process.env.ROUTER9_API_KEY,
        baseUrl: process.env.ROUTER9_BASE_URL || 'http://127.0.0.1:20128/v1',
        model: process.env.ROUTER9_MODEL || 'nvidia/minimaxai/minimax-m2.7'
    },

    bot: {
        maxHistoryPerUser: parseInt(process.env.MAX_HISTORY_PER_USER) || 20,
        systemPrompt: process.env.SYSTEM_PROMPT || 'Kamu adalah AI assistant yang ramah dan profesional.'
    }
};
