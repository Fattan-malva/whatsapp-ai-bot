require('dotenv').config();
const sql = require('mssql');

const config = {
    user: process.env.DB_USER || 'sa',
    password: process.env.DB_PASSWORD || '',
    server: process.env.DB_SERVER || 'localhost',
    port: parseInt(process.env.DB_PORT) || 1433,
    database: process.env.DB_NAME || 'wabot_ai',
    options: {
        encrypt: false, // set true for Azure SQL
        trustServerCertificate: true // dev/test only
    },
    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
    }
};

class DbService {
    constructor() {
        this.pool = null;
        this.connecting = null;
    }

    async ensureConnected() {
        if (this.pool) return;
        if (this.connecting) return this.connecting;
        this.connecting = this.init();
        return this.connecting;
    }

    async init() {
        try {
            this.pool = await sql.connect(config);
            console.log('✅ Connected to SQL Server');
            await this.createTables();
        } catch (error) {
            this.pool = null;
            this.connecting = null;
            console.error('❌ Database connection failed:', error);
            throw error;
        }
    }

    async createTables() {
        const schema = [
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

        for (const s of schema) {
            await this.pool.request().query(s);
        }
        console.log('✅ Database tables initialized');
    }

    // Run INSERT/UPDATE/DELETE, return { lastInsertRowid } for compat
    async run(sqlStr, params = {}) {
        await this.ensureConnected();
        const req = this.pool.request();
        for (const [key, value] of Object.entries(params)) {
            req.input(key, value);
        }
        // Append identity capture for INSERT statements
        const queryStr = sqlStr.trim().toUpperCase().startsWith('INSERT')
            ? sqlStr + '; SELECT SCOPE_IDENTITY() AS id'
            : sqlStr;
        const result = await req.query(queryStr);

        let lastInsertRowid = null;
        if (result.recordset && result.recordset.length > 0) {
            lastInsertRowid = result.recordset[0].id;
        }

        return { lastInsertRowid, rowsAffected: result.rowsAffected?.[0] || 0 };
    }

    // Run SELECT queries, return array of rows
    async query(sqlStr, params = {}) {
        await this.ensureConnected();
        const req = this.pool.request();
        for (const [key, value] of Object.entries(params)) {
            req.input(key, value);
        }
        const result = await req.query(sqlStr);
        return result.recordset || [];
    }

    // Get single row by ID
    async get(table, id) {
        await this.ensureConnected();
        const result = await this.pool.request()
            .input('id', id)
            .query(`SELECT * FROM ${table} WHERE id = @id`);
        return result.recordset[0] || null;
    }

    // Get all rows with optional WHERE
    async all(table, where = '1=1', params = {}) {
        await this.ensureConnected();
        const req = this.pool.request();
        for (const [key, value] of Object.entries(params)) {
            req.input(key, value);
        }
        const result = await req.query(`SELECT * FROM ${table} WHERE ${where}`);
        return result.recordset || [];
    }
}

module.exports = new DbService();
