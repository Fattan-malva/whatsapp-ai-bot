require('dotenv').config();
const fs = require('fs');
const path = require('path');

// Load system prompt dari personality.txt jika ada
let systemPrompt = process.env.SYSTEM_PROMPT;
if (!systemPrompt) {
    try {
        const personalityPath = path.join(__dirname, '../data/personality.txt');
        systemPrompt = fs.readFileSync(personalityPath, 'utf8').trim();
    } catch (e) {
        systemPrompt = 'Kamu adalah AI assistant yang ramah.';
    }
}

module.exports = {

    // Default / primary provider
    // Default = Google GenAI (Google AI Studio)
    // Fallback otomatis ke 9Router jika Google gagal
    aiProvider:
        (process.env.AI_PROVIDER ||
            'google')
            .toLowerCase(),

    // Google AI Studio (default)
    google: {
        apiKey:
            process.env.GOOGLE_API_KEY,

        model:
            process.env.GOOGLE_MODEL ||
            'gemini-2.5-flash'
    },

    // 9Router (fallback)
    router9: {
        apiKey:
            process.env.ROUTER9_API_KEY,

        baseUrl:
            process.env.ROUTER9_BASE_URL ||
            'http://127.0.0.1:20128/v1',

        model:
            process.env.ROUTER9_MODEL ||
            'nvidia/minimaxai/minimax-m2.7'
    },

    bot: {

        maxHistoryPerUser:
            parseInt(
                process.env.MAX_HISTORY_PER_USER
            ) || 20,

        systemPrompt
    }
};