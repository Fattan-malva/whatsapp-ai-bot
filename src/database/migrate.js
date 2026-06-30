// WaBot AI — SQL Server Migration Script
// Usage: npm run migrate
// Creates all tables if they don't exist

require('dotenv').config();
const sql = require('mssql');

const DB_CONFIG = {
    user: process.env.DB_USER || 'sa',
    password: process.env.DB_PASSWORD || '',
    server: process.env.DB_SERVER || 'localhost',
    port: parseInt(process.env.DB_PORT) || 1433,
    database: process.env.DB_NAME || 'wabot_ai',
    options: {
        encrypt: false,
        trustServerCertificate: true
    },
    pool: { max: 1, min: 0, idleTimeoutMillis: 10000 }
};

const SCHEMA = [
    `IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='users' AND xtype='U')
    CREATE TABLE users (
        id INT IDENTITY(1,1) PRIMARY KEY,
        email NVARCHAR(255) UNIQUE NOT NULL,
        password_hash NVARCHAR(255) NOT NULL,
        subscription_plan NVARCHAR(50) DEFAULT 'free',
        created_at DATETIME2 DEFAULT GETDATE()
    )`,

    `IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='bot_settings' AND xtype='U')
    CREATE TABLE bot_settings (
        user_id INT PRIMARY KEY,
        bot_name NVARCHAR(255),
        system_prompt NVARCHAR(MAX),
        welcome_message NVARCHAR(MAX),
        max_history INT DEFAULT 20,
        FOREIGN KEY (user_id) REFERENCES users(id)
    )`,

    `IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='knowledge_base' AND xtype='U')
    CREATE TABLE knowledge_base (
        id INT IDENTITY(1,1) PRIMARY KEY,
        user_id INT NOT NULL,
        doc_type NVARCHAR(50),
        content NVARCHAR(MAX),
        updated_at DATETIME2 DEFAULT GETDATE(),
        FOREIGN KEY (user_id) REFERENCES users(id)
    )`,

    `IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='whatsapp_sessions' AND xtype='U')
    CREATE TABLE whatsapp_sessions (
        user_id INT PRIMARY KEY,
        status NVARCHAR(50) DEFAULT 'disconnected',
        last_seen DATETIME2,
        FOREIGN KEY (user_id) REFERENCES users(id)
    )`,

    `IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='messages_log' AND xtype='U')
    CREATE TABLE messages_log (
        id INT IDENTITY(1,1) PRIMARY KEY,
        user_id INT NOT NULL,
        sender_number NVARCHAR(50),
        msg_role NVARCHAR(50),
        content NVARCHAR(MAX),
        created_at DATETIME2 DEFAULT GETDATE(),
        FOREIGN KEY (user_id) REFERENCES users(id)
    )`
];

async function migrate() {
    let pool;
    try {
        console.log(`🔌 Connecting to ${DB_CONFIG.server}:${DB_CONFIG.port}...`);
        pool = await sql.connect(DB_CONFIG);

        for (const s of SCHEMA) {
            await pool.request().query(s);
        }

        console.log('✅ All tables created/verified successfully');
        console.log('');
        console.log('📋 Tables:');
        console.log('  - users');
        console.log('  - bot_settings');
        console.log('  - knowledge_base');
        console.log('  - whatsapp_sessions');
        console.log('  - messages_log');
        console.log('');
        console.log('🚀 Migration complete — app is ready to start');
    } catch (err) {
        console.error('❌ Migration failed:', err.message);
        process.exit(1);
    } finally {
        if (pool) await pool.close();
    }
}

migrate();
