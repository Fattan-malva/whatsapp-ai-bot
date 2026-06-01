const fs = require('fs-extra');
const path = require('path');

const dataPath =
    path.join(__dirname, '../data');

// Indonesian + common stop words to filter
const STOP_WORDS = new Set([
    'yang', 'dan', 'di', 'ke', 'dari', 'dengan', 'untuk',
    'pada', 'adalah', 'ini', 'itu', 'atau', 'jika', 'maka',
    'tidak', 'ada', 'bisa', 'akan', 'sudah', 'saya', 'kami',
    'kita', 'kamu', 'anda', 'nya', 'lah', 'pun', 'dong',
    'deh', 'gak', 'ga', 'nggak', 'nanti', 'dulu', 'kan',
    'ya', 'ya', 'tuh', 'sih', 'dong', 'nih', 'tuh', 'loh',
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
    return tokens.filter(
        t => !STOP_WORDS.has(t)
    );
}

// Extract multi-word phrases (2-4 words)
function extractPhrases(tokens, maxLen = 4) {
    const phrases = [];
    for (let len = 2; len <= maxLen; len++) {
        for (let i = 0; i <= tokens.length - len; i++) {
            phrases.push(
                tokens.slice(i, i + len).join(' ')
            );
        }
    }
    return phrases;
}

// Split content into meaningful chunks (lines or paragraphs)
function chunkContent(content) {
    // Split on newlines first
    const lines = content
        .split(/\n+/)
        .map(l => l.trim())
        .filter(l => l.length > 0);

    // If file is small, treat as single chunk
    if (lines.length <= 3) {
        return [content];
    }

    // Otherwise return lines as chunks
    return lines;
}

// Score a chunk against query
function scoreChunk(chunk, queryTokens, queryPhrases) {
    const lowerChunk = chunk.toLowerCase();
    let score = 0;

    // Exact phrase matches (highest weight)
    for (const phrase of queryPhrases) {
        if (lowerChunk.includes(phrase)) {
            score += phrase.split(' ').length * 3;
        }
    }

    // Individual word matches (medium weight)
    for (const token of queryTokens) {
        if (lowerChunk.includes(token)) {
            score += 2;
        }
    }

    // Bonus: chunk contains query as substring
    const fullQuery = queryTokens.join(' ');
    if (lowerChunk.includes(fullQuery)) {
        score += 10;
    }

    // File-level score: chunk belongs to a file whose name
    // matches a query token (e.g. "produk" → product.txt)
    // — gives minor boost so header chunks still rank their file
    if (chunk.__file) {
        for (const token of queryTokens) {
            if (chunk.__file.toLowerCase().includes(token)) {
                score += 1;
            }
        }
    }

    return score;
}

// Main search function
async function searchRelevantContext(query) {

    try {

        const files = await fs.readdir(dataPath);

        if (!files || files.length === 0) {
            console.log('⚠️ RAG: No data files found');
            return '';
        }

        // Tokenize query
        const allTokens = tokenize(query);
        const queryTokens = filterStopWords(allTokens);
        const queryPhrases = extractPhrases(allTokens);

        // If query is too short (just stop words), use whole query
        const effectiveTokens = queryTokens.length > 0
            ? queryTokens
            : allTokens;

        console.log('🔍 RAG query tokens:', effectiveTokens);

        // Edge case: empty/meaningless query → return all data
        if (effectiveTokens.length === 0) {
            console.log('⚠️ RAG: Empty query, returning all data');
            const allContent = [];
            for (const file of files) {
                const filePath = path.join(dataPath, file);
                const content = await fs.readFile(filePath, 'utf8');
                allContent.push(`[${file}]\n${content}`);
            }
            return allContent.join('\n\n---\n\n');
        }

        // Score all chunks across all files
        const scoredChunks = [];

        for (const file of files) {

            const filePath = path.join(dataPath, file);
            const content = await fs.readFile(filePath, 'utf8');

            const chunks = chunkContent(content);

            for (const chunk of chunks) {

                const score = scoreChunk(
                    chunk,
                    effectiveTokens,
                    queryPhrases
                );

                if (score > 0) {
                    scoredChunks.push({
                        file,
                        chunk,
                        score
                    });
                }
            }
        }

        // Sort by score descending
        scoredChunks.sort((a, b) => b.score - a.score);

        // If we have matches, return top chunks
        if (scoredChunks.length > 0) {

            const topChunks = scoredChunks
                .slice(0, 5)
                .map(c => `[${c.file}]\n${c.chunk}`)
                .join('\n\n---\n\n');

            console.log('✅ RAG found', scoredChunks.length, 'matches, top score:', scoredChunks[0].score);

            return topChunks;
        }

        // FALLBACK: No matches found → return ALL data
        // This ensures AI always has context to work with
        console.log('⚠️ RAG: No matches, returning all data');

        let allContent = [];

        for (const file of files) {
            const filePath = path.join(dataPath, file);
            const content = await fs.readFile(filePath, 'utf8');
            allContent.push(
                `[${file}]\n${content}`
            );
        }

        return allContent.join('\n\n---\n\n');

    } catch (error) {

        console.log('❌ RAG Error:', error.message);
        return '';
    }
}

module.exports = searchRelevantContext;