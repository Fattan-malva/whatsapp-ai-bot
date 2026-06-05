# WaBot AI - WhatsApp AI Customer Service Bot (SaaS Platform)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18-brightgreen)](https://nodejs.org/)

WaBot AI adalah platform **SaaS** (Software as a Service) untuk mengotomatisasi layanan pelanggan di WhatsApp menggunakan kecerdasan buatan. Platform ini memungkinkan pengguna membuat chatbot WhatsApp pribadi yang terhubung langsung ke nomor WhatsApp bisnis mereka, dengan kemampuan untuk belajar dari basis pengetahuan khusus dan memberikan respons yang natural dalam Bahasa Indonesia.

## 🚀 Fitur Utama

- **Multi-Tenant SaaS**: Setiap pengguna memiliki akun sendiri, koneksi WhatsApp independen, dan basis pengetahuan pribadi.
- **AI Cerdas**: Menggunakan Google Gemini AI (dengan fallback ke 9Router) untuk memahami konteks dan memberikan respons yang natural.
- **Basis Pengetahuan Kustom**: Setiap pengguna dapat mengupload informasi perusahaan dan produk mereka sendiri.
- **Manajemen Percakapan**: Riwayat chat disimpan per pengguna dengan batas konfigurasi.
- **Dashboard Modern**: Antarmuka pengguna yang bersih dan responsif untuk mengelola bot.
- **Keamanan**: Autentikasi JWT untuk melindungi data pengguna.
- **Real-time Updates**: Menggunakan Server-Sent Events (SSE) untuk status koneksi WhatsApp.
- **Deploy Mudah**: Hanya memerlukan Node.js dan database SQLite (tidak perlu layanan eksternal kompleks).

## 📋 Prasyarat

- Node.js (v18 atau lebih baru)
- npm (biasanya sudah terinstall bersama Node.js)
- Browser modern (Chrome, Firefox, Safari, Edge)

## 🔧 Instalasi

1. **Clone repository**
   ```bash
   git clone https://github.com/yourusername/wabot-ai-saas.git
   cd wabot-ai-saas
   ```

2. **Install dependensi**
   ```bash
   npm install
   ```

3. **Setup variabel lingkungan**
   Buat file `.env` di direktori root berdasarkan contoh di bawah:
   ```env
   PORT=3000
   
   # AI Provider (google atau router9)
   AI_PROVIDER=google
   
   # Google Gemini AI
   GOOGLE_API_KEY=your_google_api_key_here
   GOOGLE_MODEL=gemini-2.5-flash
   
   # 9Router (fallback)
   ROUTER9_API_KEY=your_router9_api_key_here
   ROUTER9_BASE_URL=http://127.0.0.1:20128/v1
   ROUTER9_MODEL=nvidia/minimaxai/minimax-m2.7
   
   # JWT Secret (penting untuk produksi!)
   JWT_SECRET=your_super_secret_jwt_key_here_min_32_chars
   
   # Default Bot Settings
   SYSTEM_PROMPT=Kamu adalah AI assistant yang ramah dan profesional.
   MAX_HISTORY_PER_USER=20
   ```

4. **Jalankan aplikasi**
   ```bash
   npm start
   ```
   
   Untuk development dengan auto-restart:
   ```bash
   npm run dev
   ```

5. **Buka di browser**
   Kunjungi `http://localhost:3000` untuk melihat landing page.

## 🏗️ Struktur Proyek

```
wabot-ai-saas/
├── public/                 # Frontend (HTML, CSS, JS)
│   ├── index.html          # Landing page (SaaS marketing)
│   ├── login.html          # Halaman login
│   ├── signup.html         # Halaman daftar
│   └── pages/              # Dashboard pages (setelah login)
├── src/                    # Backend logic
│   ├── database/           # Database service (SQLite)
│   ├── handlers/           # Message handling
│   ├── memory/             # Memory service (now DB-based)
│   ├── services/           # Core services
│   │   ├── ai.service.js           # AI orchestration (per-user)
│   │   ├── auth.service.js         # User authentication
│   │   ├── rag.service.js          # Knowledge retrieval (per-user)
│   │   └── whatsapp.service.js     # Multi-tenant WhatsApp client
│   ├── utils/              # Utilities (auth middleware, etc.)
│   └── config/             # Configuration
├── memories/               # (Legacy) Chat history JSON files (tidak lagi digunakan)
├── .wwebjs_auth/           # WhatsApp session data (per-user)
├── database.sqlite         # Main application database
├── index.js                # Express server
├── package.json            # Dependencies dan scripts
└── README.md               # Ini
```

## 🗄️ Basis Data

WaBot AI menggunakan SQLite untuk semua penyimpanan data:

### Tabel Utama:
- **users**: Informasi pengguna (email, password hash, rencana langganan)
- **bot_settings**: Pengaturan bot per pengguna (nama, prompt, welcome message, max history)
- **knowledge_base**: Basis pengetahuan per pengguna (informasi perusahaan dan produk)
- **whatsapp_sessions**: Status koneksi WhatsApp per pengguna
- **messages_log**: Riwayat chat lengkap untuk analisis dan pelatihan

## 🔐 Keamanan

- Password di-hash menggunakan bcrypt sebelum disimpan ke database
- Token JWT digunakan untuk otentikasi API (expired in 30 hari)
- Setiap koneksi WhatsApp menggunakan session terisolasi per pengguna
- Tidak ada informasi sensitif yang disimpan di frontend
- Variabel rahasia (seperti API Key) hanya ada di backend dan tidak pernah dikirim ke browser

## 🌐 API Endpoints

Semua endpoint yang dilindungi memerlukan header `Authorization: Bearer <jwt_token>`

### Otentikasi
- `POST /api/auth/signup` - Daftar akun baru
- `POST /api/auth/login` - Mendapatkan token JWT
- `GET /api/user/me` - Mendapatkan profil pengguna terkini

### WhatsApp (per pengguna)
- `POST /api/whatsapp/connect` - Memulai koneksi WhatsApp
- `POST /api/whatsapp/disconnect` - Memutus koneksi WhatsApp
- `GET /api/whatsapp/status` - Mendapatkan status koneksi (termasuk QR code)

### Knowledge Base (per pengguna)
- `GET /api/knowledge` - Mendapatkan informasi perusahaan dan produk
- `POST /api/knowledge` - Mengupdate informasi perusahaan dan produk

### Pengaturan (per pengguna)
- `GET /api/settings` - Mendapatkan pengaturan bot
- `POST /api/settings` - Mengupdate pengaturan bot

### Statistik
- `GET /api/stats` - Statistik global (jumlah pengguna, pesan, dll)

### Real-time Updates
- `GET /api/events` - Server-Sent Events untuk status koneksi dan update statistik

## 🚀 Deployment

### Untuk produksi:
1. Pastikan variabel lingkungan diatur dengan benar (terutama `JWT_SECRET`)
2. Gunakan process manager seperti PM2 atau Docker
3. Pertimbangkan untuk menggunakan reverse proxy (nginx) untuk SSL
4. Database SQLite akan otomatis dibuat pada first run

### Contoh dengan PM2:
```bash
npm install -g pm2
pm2 start index.js --name wabot-ai
pm2 save
pm2 startup
```

## 📄 Lisensi

Proyek ini dilisensikan di bawah MIT License - lihat file [LICENSE](LICENSE) untuk detail lebih lanjut.

## 👨‍💻 Kontribusi

Kontribusi selalu diterima! Silakan buat pull request atau laporkan issue.

1. Fork repository
2. Buat branch fitur (`git checkout -b fitur/amazing-feature`)
3. Commit perubahan (`git commit -am 'Tambah fitur amazing'`)
4. Push ke branch (`git push origin fitur/amazing-feature`)
5. Buat Pull Request

---

**WaBot AI** - Membuat layanan pelanggan WhatsApp menjadi mudah, cerdas, dan terjangkau untuk semua bisnis.