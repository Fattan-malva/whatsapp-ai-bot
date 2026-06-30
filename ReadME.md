# WaBot AI — WhatsApp AI Chatbot SaaS Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Multi-tenant WhatsApp AI chatbot with SQL Server, Google Gemini AI, RAG knowledge base, and Stripe subscription.

## Stack

- **Backend**: Node.js, Express.js
- **AI**: Google Gemini API + 9Router fallback
- **Database**: SQL Server (`mssql`)
- **Auth**: bcrypt, JWT
- **Payment**: Stripe
- **WhatsApp**: whatsapp-web.js
- **Frontend**: Vanilla JS, HTML, CSS, Lucide Icons, ApexCharts

## Quick Start

```bash
npm install
cp .env.example .env    # fill in your config
npm run migrate         # create SQL Server tables
npm run dev             # start dev server
```

## Environment

| Variable | Description |
|----------|-------------|
| `DB_SERVER` | SQL Server host |
| `DB_PORT` | SQL Server port (default 1433) |
| `DB_USER` | SQL Server user |
| `DB_PASSWORD` | SQL Server password |
| `DB_NAME` | Database name |
| `GOOGLE_API_KEY` | Google Gemini API key |
| `JWT_SECRET` | Auth secret (min 32 chars) |
| `STRIPE_SECRET_KEY` | Stripe secret key |

Full list in [.env.example](.env.example).

## Database Tables

- `users` — accounts, plan, timestamps
- `bot_settings` — per-user bot config
- `knowledge_base` — per-user RAG data (company/product)
- `whatsapp_sessions` — WA connection state
- `messages_log` — chat history

## API

| Endpoint | Auth | Description |
|----------|------|-------------|
| `POST /api/auth/signup` | No | Register |
| `POST /api/auth/login` | No | Login |
| `GET /api/user/me` | JWT | Profile |
| `POST /api/whatsapp/connect` | JWT | Connect WA |
| `GET/POST /api/knowledge` | JWT | RAG data |
| `GET/POST /api/settings` | JWT | Bot config |
| `GET /api/stats` | No | Global stats |
| `POST /api/payment/checkout` | JWT | Stripe checkout |

## Project Structure

```
├── public/              # Frontend
├── src/
│   ├── database/        # db.service.js, migrate.js
│   ├── services/        # auth, ai, rag, whatsapp, payment
│   ├── memory/          # Chat history
│   ├── handlers/        # Message handler
│   └── config/          # App config
├── index.js             # Express server
└── .env                 # Environment vars
```

## Deployment

Use PM2 or Docker. See comments in [src/database/migrate.js](src/database/migrate.js) for manual setup.
