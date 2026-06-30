# CLAUDE.md - WaBot AI SaaS Project Guidance

## Project Overview

WaBot AI is a **SaaS platform** enabling users to create personalized WhatsApp AI chatbots. It leverages Google Gemini AI (with 9Router fallback) for natural language understanding and processing. The system features a multi-tenant architecture, per-user chat memory, and a RAG (Retrieval-Augmented Generation) knowledge base powered by user-specific text files.

## 🚀 Key Features

- **Multi-Tenancy**: Secure, isolated environments for each user.
- **AI Capabilities**: Google Gemini & 9Router integration with automatic fallback.
- **RAG Knowledge Base**: User-specific data for personalized AI responses.
- **Per-User Memory**: Persistent chat history and context.
- **WhatsApp Integration**: Seamless connection via QR code scanning.
- **Dashboard**: Centralized management for bot settings, knowledge base, and analytics.
- **Authentication**: Secure user login/signup using JWT.
- **Database**: Utilizes SQL Server for efficient data storage (user info, settings, history, knowledge).
- **Payment Gateway**: Integrated Stripe for subscription management (Free, Pro, Enterprise).
- **Real-time Updates**: SSE for connection status and dynamic data.

## 🛠️ Technology Stack

- **Backend**: Node.js, Express.js
- **AI**: Google Gemini API, 9Router (OpenAI-compatible)
- **Database**: SQL Server (`mssql`)
- **Authentication**: bcrypt, jsonwebtoken
- **Payment**: Stripe API
- **WhatsApp**: `whatsapp-web.js`
- **Frontend**: Vanilla JavaScript, HTML, CSS, Lucide Icons, ApexCharts (for dashboard)
- **Environment**: Docker (recommended for production), PM2 (process management)

## 📦 Project Structure

```
wabot-ai-saas/
├── public/                 # Frontend assets (HTML, CSS, JS)
│   ├── index.html          # Landing Page
│   ├── login.html          # Login Page
│   ├── signup.html         # Signup Page
│   └── pages/              # Dashboard pages (Dashboard, Knowledge, Settings, Logs)
├── src/
│   ├── config/             # Environment variables and config
│   ├── database/
│   │   └── db.service.js   # SQL Server database abstraction
│   ├── handlers/
│   │   └── message.handler.js  # Handles incoming WhatsApp messages
│   ├── memory/
│   │   └── memory.service.js   # Per-user chat history management (DB-based)
│   ├── services/
│   │   ├── ai.service.js       # AI orchestration logic
│   │   ├── auth.service.js     # User authentication logic
│   │   ├── payment.service.js  # Stripe payment integration
│   │   ├── rag.service.js      # RAG context retrieval (per-user)
│   │   └── whatsapp.service.js # WhatsApp client management (multi-tenant)
│   ├── utils/
│   │   └── auth.middleware.js  # JWT authentication middleware
│   └── routes/
│       └── ...             # (Future: dedicated route files if needed)
├── .env.example            # Environment variable template
├── database.sqlite         # SQLite database file
├── index.js                # Express server setup
├── package.json            # Project dependencies
└── README.md               # Project documentation (this file)
```

## 🚀 Getting Started (Development)

1.  **Clone the repository**:
    ```bash
    git clone <repository-url>
    cd wabot-ai-saas
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Environment Setup**:
    - Create a `.env` file from `.env.example`.
    - Fill in necessary API keys (Google Gemini, 9Router, Stripe) and secrets (`JWT_SECRET`).
    - **Crucial**: Ensure `JWT_SECRET` is a strong, random string (min 32 characters).
    - **For Stripe**: Use test keys (`sk_test_...`, `whsec_...`) and set `FRONTEND_URL=http://localhost:3000`.

4.  **Run the application**:
    ```bash
    npm run dev  # For development with nodemon
    # OR
    npm start    # For production run
    ```

5.  **Access the application**:
    Open `http://localhost:3000` in your browser.

6.  **Initial Setup**:
    - Signup for a new account.
    - Login.
    - Connect your WhatsApp number via the dashboard (scan QR code).
    - Configure Bot Settings and Knowledge Base.

## 🚀 Production Deployment

Refer to `DEPLOYMENT_GUIDE.md` for detailed instructions on deploying to a server (VPS, Docker) with HTTPS, process management (PM2), and database backups.

## 🔒 Security Best Practices

- **Never commit `.env` to version control**. Add it to `.gitignore`.
- Use strong, randomly generated `JWT_SECRET` and `STRIPE_SECRET_KEY`.
- Securely manage API keys (use environment variables).
- Implement rate limiting on API endpoints.
- Regularly update dependencies to patch vulnerabilities.

## 📄 API Endpoints Overview

(See `DEPLOYMENT_GUIDE.md` for a complete list and details)

- **Auth**: `/api/auth/signup`, `/api/auth/login`, `/api/user/me`
- **WhatsApp**: `/api/whatsapp/*` (user-scoped)
- **Config**: `/api/knowledge`, `/api/settings` (user-scoped)
- **Payment**: `/api/payment/*` (user-scoped + webhook)
- **Stats**: `/api/stats` (global)
- **Events**: `/api/events` (SSE)

## 🤝 Contributing

Contributions are welcome! Please follow the standard GitHub workflow: Fork, Branch, Commit, Pull Request.

## 📄 License

This project is licensed under the MIT License. See the `LICENSE` file for details.

---

**WaBot AI SaaS Platform - Empowering Your WhatsApp Business with AI**

*This document was last updated on June 5, 2026.*