# WaBot AI SaaS - Setup & Deployment Guide

## ✅ Checklist Implementasi Selesai

- [x] Multi-tenant architecture dengan per-user isolation
- [x] SQLite database dengan schema lengkap
- [x] Authentication system (JWT + bcrypt)
- [x] Multi-tenant WhatsApp service
- [x] AI service dengan per-user context
- [x] RAG system dengan per-user knowledge base
- [x] Landing page dengan pricing
- [x] Auth pages (login/signup)
- [x] User dashboard
- [x] Payment integration (Stripe)
- [x] API routes (semua protected dengan auth)
- [x] Documentation lengkap

## 🚀 Quick Start untuk Testing

### 1. Install Dependencies
```bash
npm install stripe
```

### 2. Setup .env
Buat file `.env` di root directory:
```env
PORT=3000
NODE_ENV=development

# AI Providers
AI_PROVIDER=google
GOOGLE_API_KEY=your_google_api_key
GOOGLE_MODEL=gemini-2.5-flash
ROUTER9_API_KEY=your_router9_key
ROUTER9_BASE_URL=http://127.0.0.1:20128/v1
ROUTER9_MODEL=nvidia/minimaxai/minimax-m2.7

# Auth
JWT_SECRET=your_super_secret_key_min_32_chars_very_secure

# Payment (Stripe - use test keys)
STRIPE_SECRET_KEY=sk_test_your_test_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
FRONTEND_URL=http://localhost:3000

# Bot
SYSTEM_PROMPT=Kamu adalah AI assistant yang ramah dan profesional.
MAX_HISTORY_PER_USER=20
```

### 3. Run Server
```bash
npm start
```

Output:
```
🚀 Admin Dashboard running at http://localhost:3000
✅ Connected to SQLite database
```

### 4. Test Alur SaaS

**Step 1: Kunjungi Landing Page**
```
http://localhost:3000
```
- Lihat pricing page
- Klik "Coba Gratis"

**Step 2: Signup**
```
Email: test@example.com
Password: test123456
```
- Redirect ke login

**Step 3: Login**
```
Email: test@example.com
Password: test123456
```
- Redirect ke dashboard

**Step 4: Connect WhatsApp**
- Klik "Connect WhatsApp"
- Scan QR code dengan WhatsApp

**Step 5: Update Knowledge Base**
- Pergi ke "Knowledge Base" page
- Masukkan informasi perusahaan & produk
- Klik "Simpan"

**Step 6: Test Bot**
- Kirim pesan ke nomor WhatsApp yang terhubung
- Bot seharusnya reply berdasarkan knowledge base

**Step 7: Upgrade Plan (Test Mode)**
- Klik "Upgrade to Pro"
- Gunakan Stripe test card: `4242 4242 4242 4242`
- Lihat plan user berubah di database

## 📊 Database Schema

### Users Table
```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    email TEXT UNIQUE,
    password_hash TEXT,
    plan TEXT DEFAULT 'free',  -- free, pro, enterprise
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Bot Settings Table
```sql
CREATE TABLE bot_settings (
    user_id INTEGER PRIMARY KEY,
    bot_name TEXT,
    system_prompt TEXT,
    welcome_message TEXT,
    max_history INTEGER DEFAULT 20
);
```

### Knowledge Base Table
```sql
CREATE TABLE knowledge_base (
    id INTEGER PRIMARY KEY,
    user_id INTEGER,
    type TEXT,  -- 'company' or 'product'
    content TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### WhatsApp Sessions Table
```sql
CREATE TABLE whatsapp_sessions (
    user_id INTEGER PRIMARY KEY,
    status TEXT,  -- 'connected', 'disconnected', 'qr_ready'
    last_seen DATETIME
);
```

### Messages Log Table
```sql
CREATE TABLE messages_log (
    id INTEGER PRIMARY KEY,
    user_id INTEGER,
    sender_number TEXT,
    role TEXT,  -- 'user' or 'assistant'
    content TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## 🔍 Testing Payment Flow

### 1. Stripe Test Mode
- Use publishable key: `pk_test_...`
- Test cards: `4242 4242 4242 4242` (success), `4000 0000 0000 0002` (decline)

### 2. Create Checkout Session
```bash
curl -X POST http://localhost:3000/api/payment/checkout \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"planId": "pro"}'
```

Response:
```json
{
  "sessionId": "cs_test_...",
  "url": "https://checkout.stripe.com/pay/..."
}
```

### 3. Payment Webhook
Set up local webhook testing:
```bash
stripe listen --forward-to localhost:3000/api/payment/webhook
```

## 🎯 Production Deployment

### Prerequisites
- VPS (DigitalOcean, Linode, AWS)
- Domain name
- SSL certificate (Let's Encrypt)
- Stripe live keys

### Deployment Steps

1. **Clone repository**
```bash
git clone <repo-url>
cd wabot-ai-saas
```

2. **Install & build**
```bash
npm install
npm run build  # if exists, otherwise skip
```

3. **Setup environment**
```bash
nano .env  # Add production keys
```

4. **Use process manager (PM2)**
```bash
npm install -g pm2
pm2 start index.js --name wabot-ai
pm2 save
pm2 startup
```

5. **Setup Nginx reverse proxy**
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

6. **Enable HTTPS (Let's Encrypt)**
```bash
sudo apt-get install certbot
sudo certbot certonly --nginx -d yourdomain.com
```

7. **Backup database**
```bash
# Automated daily backup
0 2 * * * cp /app/database.sqlite /backup/database.sqlite.$(date +\%Y\%m\%d)
```

## 📈 Monitoring & Logging

### Check server status
```bash
pm2 status
pm2 logs wabot-ai
```

### Monitor database
```bash
sqlite3 database.sqlite
sqlite> SELECT COUNT(*) FROM users;
sqlite> SELECT COUNT(*) FROM messages_log;
```

### View WhatsApp connections
```bash
sqlite3 database.sqlite
sqlite> SELECT user_id, status FROM whatsapp_sessions;
```

## 🐛 Troubleshooting

### Issue: Database locked
```bash
# Solution: Restart the app
pm2 restart wabot-ai
```

### Issue: WhatsApp connection fails
- Check if port 3000 is accessible
- Verify GOOGLE_API_KEY is valid
- Check WhatsApp service logs: `pm2 logs wabot-ai`

### Issue: Payment webhook not firing
- Verify STRIPE_WEBHOOK_SECRET is correct
- Check if Stripe can reach your webhook URL
- Test with: `stripe trigger payment_intent.succeeded`

### Issue: Users can see other users' data
- This should NEVER happen if auth is working
- Check JWT_SECRET is strong
- Verify authMiddleware is applied to all routes

## 📚 API Documentation

All endpoints require `Authorization: Bearer <JWT_TOKEN>` except auth endpoints.

### Authentication
- `POST /api/auth/signup` - Create account
- `POST /api/auth/login` - Get JWT token
- `GET /api/user/me` - Get current user

### WhatsApp Management
- `POST /api/whatsapp/connect` - Start WhatsApp connection
- `POST /api/whatsapp/disconnect` - End WhatsApp connection
- `GET /api/whatsapp/status` - Get connection status + QR code

### Bot Configuration
- `GET /api/settings` - Get bot settings
- `POST /api/settings` - Update bot settings
- `GET /api/knowledge` - Get knowledge base
- `POST /api/knowledge` - Update knowledge base

### Payment
- `POST /api/payment/checkout` - Create Stripe checkout session
- `GET /api/payment/portal` - Access billing portal
- `POST /api/payment/webhook` - Stripe webhook (public)

### Statistics
- `GET /api/stats` - Get global statistics

## ✨ Summary

**WaBot AI SaaS adalah platform siap pakai untuk:**
- ✅ Menjalankan multiple WhatsApp bot (per-user)
- ✅ Mengatur knowledge base custom (per-user)
- ✅ Monetisasi via Stripe (free/pro/enterprise)
- ✅ Deploy dengan mudah (Node.js + SQLite)
- ✅ Scale dengan database migration (SQLite → PostgreSQL)

**Ready untuk production dengan:**
- Multi-tenant architecture
- Complete authentication
- Payment processing
- Real-time WebSocket updates
- Professional UI/UX

---

**Terima kasih telah menggunakan WaBot AI! 🚀**
