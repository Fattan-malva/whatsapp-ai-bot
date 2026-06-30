const fs = require('fs-extra');
const path = require('path');
const db = require('../database/db.service');

const dataPath = path.join(__dirname, '../data');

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

// Clean and tokenize query
function tokenize(text) {
    return text
        .toLowerCase()
        .replace(/[^\w\s]/g, ' ')
        .split(/\s+/)
        .filter(w => w.length > 1);
}

// Filter stop words from tokens
function filterStopWords(tokens) {
    return tokens.filter(t => !STOP_WORDS.has(t));
}

// Extract multi-word phrases (2-4 words)
function extractPhrases(tokens, maxLen = 4) {
    const phrases = [];
    for (let len = 2; len <= maxLen; len++) {
        for (let i = 0; i <= tokens.length - len; i++) {
            phrases.push(tokens.slice(i, i + len).join(' '));
        }
    }
    return phrases;
}

// Split content into meaningful chunks (lines or paragraphs)
function chunkContent(content) {
    const lines = content.split(/\n+/)
        .map(l => l.trim())
        .filter(l => l.length > 0);

    if (lines.length <= 3) {
        return [content];
    }
    return lines;
}

// Score a chunk against query
function scoreChunk(chunk, queryTokens, queryPhrases) {
    const lowerChunk = chunk.toLowerCase();
    let score = 0;

    for (const phrase of queryPhrases) {
        if (lowerChunk.includes(phrase)) {
            score += phrase.split(' ').length * 3;
        }
    }

    for (const token of queryTokens) {
        if (lowerChunk.includes(token)) {
            score += 2;
        }
    }

    const fullQuery = queryTokens.join(' ');
    if (lowerChunk.includes(fullQuery)) {
        score += 10;
    }

    return score;
}

// Get user-specific knowledge base from DB
async function getUserKnowledgeBase(userId) {
    const knowledge = await db.query(
        'SELECT doc_type, content FROM knowledge_base WHERE user_id = @userId',
        { userId }
    );
    return knowledge;
}

// Main search function
async function searchRelevantContext(query, userId = null) {
    try {
        let files = [];
        let userKnowledge = [];

        // Get global data files
        try {
            files = await fs.readdir(dataPath);
        } catch (e) {
            console.log('⚠️ RAG: Cannot read global data files');
        }

        // Get user-specific knowledge if userId provided
        if (userId) {
            userKnowledge = await getUserKnowledgeBase(userId);
        }

        // Tokenize query
        const allTokens = tokenize(query);
        const queryTokens = filterStopWords(allTokens);
        const queryPhrases = extractPhrases(allTokens);

        const effectiveTokens = queryTokens.length > 0 ? queryTokens : allTokens;

        console.log('🔍 RAG query tokens:', effectiveTokens);

        // Edge case: empty query → return all data
        if (effectiveTokens.length === 0) {
            console.log('⚠️ RAG: Empty query, returning all data');
            const allContent = [];
            for (const file of files) {
                const filePath = path.join(dataPath, file);
                const content = await fs.readFile(filePath, 'utf8');
                allContent.push(`[${file}]\n${content}`);
            }
            // Add user knowledge
            for (const kb of userKnowledge) {
                allContent.push(`[${kb.doc_type}]\n${kb.content}`);
            }
            return allContent.join('\n\n---\n\n');
        }

        const scoredChunks = [];

        // Score global files
        for (const file of files) {
            const filePath = path.join(dataPath, file);
            const content = await fs.readFile(filePath, 'utf8');
            const chunks = chunkContent(content);

            for (const chunk of chunks) {
                const score = scoreChunk(chunk, effectiveTokens, queryPhrases);
                if (score > 0) {
                    scoredChunks.push({ file, chunk, score });
                }
            }
        }

        // Score user knowledge
        for (const kb of userKnowledge) {
            const chunks = chunkContent(kb.content);
            for (const chunk of chunks) {
                const score = scoreChunk(chunk, effectiveTokens, queryPhrases);
                if (score > 0) {
                    scoredChunks.push({ file: kb.doc_type, chunk, score });
                }
            }
        }

        // Sort by score descending
        scoredChunks.sort((a, b) => b.score - a.score);

        if (scoredChunks.length > 0) {
            const topChunks = scoredChunks.slice(0, 5)
                .map(c => `[${c.file}]\n${c.chunk}`)
                .join('\n\n---\n\n');

            console.log('✅ RAG found', scoredChunks.length, 'matches, top score:', scoredChunks[0].score);
            return topChunks;
        }

        // FALLBACK: No matches → return all data
        console.log('⚠️ RAG: No matches, returning all data');
        const allContent = [];
        for (const file of files) {
            const filePath = path.join(dataPath, file);
            const content = await fs.readFile(filePath, 'utf8');
            allContent.push(`[${file}]\n${content}`);
        }
        for (const kb of userKnowledge) {
            allContent.push(`[${kb.doc_type}]\n${kb.content}`);
        }
        return allContent.join('\n\n---\n\n');

    } catch (error) {
        console.log('❌ RAG Error:', error.message);
        return '';
    }
}

module.exports = searchRelevantContext;
