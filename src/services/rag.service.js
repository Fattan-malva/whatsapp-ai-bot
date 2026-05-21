const fs = require('fs-extra');
const path = require('path');

const dataPath =
    path.join(__dirname, '../data');

async function searchRelevantContext(query) {

    const files =
        await fs.readdir(dataPath);

    let contexts = [];

    for (const file of files) {

        const filePath =
            path.join(dataPath, file);

        const content =
            await fs.readFile(filePath, 'utf8');

        // simple keyword matching
        const lowerContent =
            content.toLowerCase();

        const lowerQuery =
            query.toLowerCase();

        // scoring sederhana
        let score = 0;

        const words =
            lowerQuery.split(' ');

        for (const word of words) {

            if (
                lowerContent.includes(word)
            ) {
                score++;
            }
        }

        if (score > 0) {

            contexts.push({
                file,
                score,
                content
            });
        }
    }

    // urutkan paling relevan
    contexts.sort(
        (a, b) => b.score - a.score
    );

    // ambil top 3
    return contexts
        .slice(0, 3)
        .map(c => c.content)
        .join('\n\n');
}

module.exports =
    searchRelevantContext;