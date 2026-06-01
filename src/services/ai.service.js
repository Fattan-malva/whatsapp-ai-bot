const axios = require('axios');
const {
    GoogleGenAI
} = require('@google/genai');

const config = require('../config/config');
const searchRelevantContext =
    require('./rag.service');
const {
    loadMemory,
    addToHistory
} = require('../memory/memory.service');

// Build messages payload (shared)
function buildMessages(
    userMessage,
    ragContext,
    memory
) {
    return [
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

                ATURAN MENJAWAB:
                - Utamakan jawab dari DATABASE di bawah
                - Jika pertanyaan user cocok dengan data di DATABASE, jawab dengan jelas
                - Jika user menyapa (halo, hai, assalamualaikum): balas ramah
                - Jika user tanya hal umum yang tidak ada di DATABASE:
                  jawab dengan singkat, ramah, arahkan ke topik yang tersedia
                - Jika benar-benar tidak ada info sama sekali:
                  "Maaf kak, untuk informasi tersebut belum tersedia 🙏
                  Silakan hubungi admin untuk detail lebih lanjut ya kak"
                - JANGAN menjawab dengan "tidak tersedia" untuk sapaan atau pertanyaan yang jelas-jelas bisa dijawab

                DATABASE (knowledge base):
                ${ragContext || '(Belum ada data, jawab sapaan dengan ramah dan arahkan user)'}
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
}

// Convert OpenAI-style messages
// to Gemini contents format
function toGeminiContents(messages) {
    const contents = [];
    let systemText = '';

    for (const m of messages) {
        if (m.role === 'system') {
            systemText +=
                (systemText ? '\n\n' : '') +
                m.content;
            continue;
        }

        contents.push({
            role: m.role === 'assistant'
                ? 'model'
                : 'user',
            parts: [
                { text: m.content }
            ]
        });
    }

    return {
        systemInstruction:
            systemText || undefined,
        contents
    };
}

// Try Google GenAI (default)
async function callGoogleGenAI(
    messages
) {
    if (!config.google.apiKey) {
        throw new Error(
            'GOOGLE_API_KEY not set'
        );
    }

    const ai = new GoogleGenAI({
        apiKey: config.google.apiKey
    });

    const {
        systemInstruction,
        contents
    } = toGeminiContents(messages);

    const response =
        await ai.models.generateContent({
            model:
                config.google.model,
            contents,
            config: systemInstruction
                ? { systemInstruction }
                : undefined
        });

    const text =
        response?.text ||
        response?.candidates?.[0]
            ?.content?.parts?.[0]
            ?.text ||
        '';

    if (!text) {
        throw new Error(
            'Empty response from Google GenAI'
        );
    }

    return text;
}

// Try 9Router (fallback)
async function callRouter9(messages) {

    if (!config.router9.apiKey) {
        throw new Error(
            'ROUTER9_API_KEY not set'
        );
    }

    const response =
        await axios.post(
            `${config.router9.baseUrl}/chat/completions`,
            {
                model:
                    config.router9.model,
                messages,
                stream: false
            },
            {
                headers: {
                    Authorization:
                        `Bearer ${config.router9.apiKey}`
                },
                timeout: 60000
            }
        );

    const text =
        response.data
            .choices?.[0]
            ?.message?.content ||
        '';

    if (!text) {
        throw new Error(
            'Empty response from 9Router'
        );
    }

    return text;
}

// Main entry: default Google,
// auto-fallback to 9Router
async function callAI(
    userNumber,
    userMessage
) {

    try {

        const memory =
            loadMemory(userNumber);

        const ragContext =
            await searchRelevantContext(
                userMessage
            );

        const messages = buildMessages(
            userMessage,
            ragContext,
            memory
        );

        let aiResponse = '';

        // Try primary provider first
        try {

            if (
                config.aiProvider ===
                'google'
            ) {
                aiResponse =
                    await callGoogleGenAI(
                        messages
                    );
            } else {
                aiResponse =
                    await callRouter9(
                        messages
                    );
            }

        } catch (primaryErr) {

            console.log(
                '⚠️ Primary AI gagal:',
                primaryErr.message
            );

            // Auto fallback to 9Router
            aiResponse =
                await callRouter9(
                    messages
                );
        }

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

        return '🤖 AI error, silakan coba lagi nanti.';
    }
}

module.exports = callAI;
