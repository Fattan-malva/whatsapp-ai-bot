const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../database/db.service');

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-saas-key';
const SALT_ROUNDS = 10;

class AuthService {
    async signup(email, password) {
        try {
            // Check if user exists
            const user = db.get('users', email); // Note: this should be by email, a helper needed
            const existingUser = db.query('SELECT * FROM users WHERE email = ?', [email])[0];

            if (existingUser) {
                throw new Error('Email already registered');
            }

            const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

            const result = db.run(
                'INSERT INTO users (email, password_hash) VALUES (?, ?)',
                [email, passwordHash]
            );

            const userId = result.lastInsertRowid;

            // Initialize default settings for the user
            db.run(
                'INSERT INTO bot_settings (user_id, bot_name, system_prompt, welcome_message) VALUES (?, ?, ?, ?)',
                [userId, 'My AI Bot', 'You are a helpful assistant.', 'Halo kak! Ada yang bisa kami bantu?']
            );

            return { userId, email };
        } catch (error) {
            console.error('Signup error:', error);
            throw error;
        }
    }

    async login(email, password) {
        try {
            const user = db.query('SELECT * FROM users WHERE email = ?', [email])[0];

            if (!user) {
                throw new Error('Invalid email or password');
            }

            const match = await bcrypt.compare(password, user.password_hash);
            if (!match) {
                throw new Error('Invalid email or password');
            }

            const token = jwt.sign(
                { userId: user.id, email: user.email },
                JWT_SECRET,
                { expiresIn: '30d' }
            );

            return { token, user: { id: user.id, email: user.email, plan: user.plan } };
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    }

    verifyToken(token) {
        try {
            return jwt.verify(token, JWT_SECRET);
        } catch (error) {
            return null;
        }
    }
}

module.exports = new AuthService();
