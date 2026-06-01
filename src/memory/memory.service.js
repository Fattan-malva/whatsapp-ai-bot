const fs = require('fs-extra');
const path = require('path');

const config = require('../config/config');

const memoriesPath =
    path.join(__dirname, '../../memories');

fs.ensureDirSync(memoriesPath);

const memoryCache = new Map();

function getFile(userNumber) {

    return path.join(
        memoriesPath,
        `${userNumber}.json`
    );
}

function isFirstChat(userNumber) {

    const memory =
        loadMemory(userNumber);

    return memory.history.length === 0;
}

function loadMemory(userNumber) {

    if (memoryCache.has(userNumber)) {
        return memoryCache.get(userNumber);
    }

    const file = getFile(userNumber);

    if (fs.existsSync(file)) {

        const memory =
            fs.readJsonSync(file);

        memoryCache.set(
            userNumber,
            memory
        );

        return memory;
    }

    const newMemory = {
        history: []
    };

    saveMemory(
        userNumber,
        newMemory
    );

    return newMemory;
}

function saveMemory(userNumber, memory) {

    fs.writeJsonSync(
        getFile(userNumber),
        memory,
        {
            spaces: 2
        }
    );

    memoryCache.set(
        userNumber,
        memory
    );
}

function addToHistory(
    userNumber,
    role,
    content
) {

    const memory =
        loadMemory(userNumber);

    memory.history.push({
        role,
        content,
        timestamp: new Date().toISOString()
    });

    if (
        memory.history.length >
        config.bot.maxHistoryPerUser
    ) {

        memory.history =
            memory.history.slice(
                -config.bot.maxHistoryPerUser
            );
    }

    saveMemory(
        userNumber,
        memory
    );
}

async function clearMemory(userNumber) {

    try {

        const filePath =
            getFile(userNumber);

        // hapus cache
        memoryCache.delete(userNumber);

        // hapus file
        if (fs.existsSync(filePath)) {

            await fs.remove(filePath);
        }

        return true;

    } catch (error) {

        console.log(
            'Clear memory error:',
            error.message
        );

        return false;
    }
}
module.exports = {
    loadMemory,
    addToHistory,
    clearMemory,
    isFirstChat
};