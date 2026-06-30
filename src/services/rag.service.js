const db = require('../database/db.service');

// Indonesian + common stop words to filter
const STOP_WORDS = new Set([
    'yang', 'dan', 'di', 'ke', 'dari', 'dengan', 'untuk',
    'pada', 'adalah', 'ini', 'itu', 'atau', 'jika', 'maka',
    'tidak', 'ada', 'bisa', 'akan', 'sudah', 'saya', 'kami',
    'kita', 'kamu', 'anda', 'nya', 'lah', 'pun', 'dong',
    'deh', 'gak', 'ga', 'nggak', 'nanti', 'dulu', 'kan',
    'ya', 'tuh', 'sih', 'nih', 'loh',
    'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be',
    'have', 'has', 'had', 'do', 'does', 'did', 'will',
    'would', 'could', 'should', 'may', 'might', 'can',
    'what', 'which', 'who', 'whom', 'whose', 'where',
    'when', 'why', 'how', 'this', 'that', 'these', 'those',
    'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me',
    'him', 'her', 'us', 'them', 'my', 'your', 'his',
    'its', 'our', 'their'
]);

function tokenize(text) {
    return text
        .toLowerCase()
        .replace(/[^\w\s]/g, ' ')
        .split(/\s+/)
        .filter(w => w.length > 1);
}

function filterStopWords(tokens) {
    return tokens.filter(t => !STOP_WORDS.has(t));
}

function extractPhrases(tokens, maxLen = 4) {
    const phrases = [];
    for (let len = 2; len <= maxLen; len++) {
        for (let i = 0; i <= tokens.length - len; i++) {
            phrases.push(tokens.slice(i, i + len).join(' '));
        }
    }
    return phrases;
}

function chunkContent(content) {
    const lines = content.split(/\n+/)
        .map(l => l.trim())
        .filter(l => l.length > 0);
    if (lines.length <= 3) return [content];
    return lines;
}

function scoreChunk(chunk, queryTokens, queryPhrases) {
    const lowerChunk = chunk.toLowerCase();
    let score = 0;
    for (const phrase of queryPhrases) {
        if (lowerChunk.includes(phrase)) score += phrase.split(' ').length * 3;
    }
    for (const token of queryTokens) {
        if (lowerChunk.includes(token)) score += 2;
    }
    const fullQuery = queryTokens.join(' ');
    if (lowerChunk.includes(fullQuery)) score += 10;
    return score;
}

// Get user-specific knowledge base from DB only
async function getUserKnowledgeBase(userId) {
    return await db.query(
        'SELECT doc_type, content FROM knowledge_base WHERE user_id = @userId',
        { userId }
    );
}

async function searchRelevantContext(query, userId = null) {
    try {
        if (!userId) return '';

        const userKnowledge = await getUserKnowledgeBase(userId);

        const allTokens = tokenize(query);
        const queryTokens = filterStopWords(allTokens);
        const queryPhrases = extractPhrases(allTokens);
        const effectiveTokens = queryTokens.length > 0 ? queryTokens : allTokens;

        if (effectiveTokens.length === 0 || userKnowledge.length === 0) {
            return userKnowledge.map(kb => `[${kb.doc_type}]\n${kb.content}`).join('\n\n---\n\n');
        }

        const scoredChunks = [];
        for (const kb of userKnowledge) {
            const chunks = chunkContent(kb.content);
            for (const chunk of chunks) {
                const score = scoreChunk(chunk, effectiveTokens, queryPhrases);
                if (score > 0) scoredChunks.push({ file: kb.doc_type, chunk, score });
            }
        }

        scoredChunks.sort((a, b) => b.score - a.score);

        if (scoredChunks.length > 0) {
            return scoredChunks.slice(0, 5)
                .map(c => `[${c.file}]\n${c.chunk}`)
                .join('\n\n---\n\n');
        }

        // Fallback: return all knowledge
        return userKnowledge.map(kb => `[${kb.doc_type}]\n${kb.content}`).join('\n\n---\n\n');
    } catch (error) {
        console.log('❌ RAG Error:', error.message);
        return '';
    }
}

module.exports = searchRelevantContext;
