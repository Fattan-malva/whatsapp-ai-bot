const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs-extra');

const DB_PATH = path.join(__dirname, '../../database.sqlite');

class DbService {
    constructor() {
        this.db = null;
    }

    init() {
        try {
            this.db = new Database(DB_PATH);
            console.log('✅ Connected to SQLite database');
            this.createTables();
        } catch (error) {
            console.error('❌ Database connection failed:', error);
            throw error;
        }
    }

    createTables() {
        const schema = [
            `CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                plan TEXT DEFAULT 'free',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`,
            `CREATE TABLE IF NOT EXISTS bot_settings (
                user_id INTEGER PRIMARY KEY,
                bot_name TEXT,
                system_prompt TEXT,
                welcome_message TEXT,
                max_history INTEGER DEFAULT 20,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )`,
            `CREATE TABLE IF NOT EXISTS knowledge_base (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                type TEXT CHECK(type IN ('company', 'product')),
                content TEXT,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )`,
            `CREATE TABLE IF NOT EXISTS whatsapp_sessions (
                user_id INTEGER PRIMARY KEY,
                status TEXT DEFAULT 'disconnected',
                last_seen DATETIME,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )`,
            `CREATE TABLE IF NOT EXISTS messages_log (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                sender_number TEXT,
                role TEXT,
                content TEXT,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )`
        ];

        schema.forEach(sql => {
            this.db.exec(sql);
        });
        console.log('✅ Database tables initialized');
    }

    // Helper methods for common queries
    get(table, id) {
        return this.db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(id);
    }

    all(table, where = '1=1', params = []) {
        return this.db.prepare(`SELECT * FROM ${table} WHERE ${where}`).all(...params);
    }

    run(sql, params = []) {
        return this.db.prepare(sql).run(...params);
    }

    query(sql, params = []) {
        return this.db.prepare(sql).all(...params);
    }
}

module.exports = new DbService();
