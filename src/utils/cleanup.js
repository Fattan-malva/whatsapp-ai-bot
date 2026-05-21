const fs = require('fs-extra');
const path = require('path');

const memoriesPath =
    path.join(__dirname, '../../memories');

async function cleanupOldMemories() {

    try {

        const files =
            await fs.readdir(memoriesPath);

        const now = Date.now();

        for (const file of files) {

            const filePath =
                path.join(memoriesPath, file);

            const stats =
                await fs.stat(filePath);

            const age =
                now - stats.mtimeMs;

            // 7 hari
            if (
                age >
                7 * 24 * 60 * 60 * 1000
            ) {

                await fs.remove(filePath);

                console.log(
                    `🧹 Deleted ${file}`
                );
            }
        }

    } catch (error) {

        console.log(
            'Cleanup error:',
            error.message
        );
    }
}

module.exports =
    cleanupOldMemories;