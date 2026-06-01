// Smoke test for RAG
process.env.AI_PROVIDER = 'google';
process.env.GOOGLE_API_KEY = 'fake';
process.env.ROUTER9_API_KEY = 'fake';

const searchRelevantContext =
    require('./src/services/rag.service');

(async () => {
    const queries = [
        'jam operasional berapa?',
        'halo kak',
        'dimana alamat hotel?',
        'produk apa saja?',
        'vps',
        'hosting',
        'berapa harga dedicated server?',
        'apa itu hotel?',
        'mau pesan',
        '?'
    ];

    for (const q of queries) {
        console.log('\n=========================================');
        console.log('QUERY:', q);
        const r = await searchRelevantContext(q);
        console.log('--- RESULT ---');
        console.log(r || '(EMPTY)');
    }
})();
