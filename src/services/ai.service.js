const axios = require('axios');
const config = require('../config/config');
const searchRelevantContext =
    require('./rag.service');
const {
    loadMemory,
    addToHistory
} = require('../memory/memory.service');

async function callAI(userNumber, userMessage) {

    try {

        const memory =
            loadMemory(userNumber);

        const ragContext =
            await searchRelevantContext(
                userMessage
            );

        const messages = [
            {
                role: 'system',

                content: `
                ${config.bot.systemPrompt}

                ROLE:
                Kamu adalah customer service WhatsApp yang sangat ramah,
                professional, cepat membantu, sopan, natural,
                dan terasa seperti admin manusia asli.

                GAYA BICARA:
                - Gunakan bahasa Indonesia santai tapi sopan
                - Gunakan emoji seperlunya
                - Jangan terlalu formal
                - Jangan terlalu kaku seperti AI
                - Jawaban singkat, jelas, membantu
                - Panggil user dengan kak/kakak bila cocok
                - Gunakan formatting WhatsApp yang rapi

                ATURAN:
                - Jawab HANYA dari DATABASE
                - Jangan mengarang jawaban
                - Jika data tidak tersedia jawab:
                "Maaf kak, informasi tersebut belum tersedia di database kami 🙏"

                - Jika user menyapa:
                balas dengan ramah

                - Jika user bingung:
                bimbing pelan-pelan

                DATABASE:
                ${ragContext}
                `
            },

            ...memory.history.map(h => ({
                role: h.role,
                content: h.content
            })),

            {
                role: 'user',
                content: userMessage
            }
        ];

        const response = await axios.post(
            `${config.router9.baseUrl}/chat/completions`,
            {
                model: config.router9.model,
                messages,
                stream: false
            },
            {
                headers: {
                    Authorization:
                        `Bearer ${config.router9.apiKey}`
                }
            }
        );

        const aiResponse =
            response.data.choices?.[0]
                ?.message?.content ||
            'Tidak ada respon';

        addToHistory(
            userNumber,
            'user',
            userMessage
        );

        addToHistory(
            userNumber,
            'assistant',
            aiResponse
        );

        return aiResponse;

    } catch (error) {

        console.log(
            'AI ERROR:',
            error.response?.data ||
            error.message
        );

        return '🤖 AI error.';
    }
}

module.exports = callAI;