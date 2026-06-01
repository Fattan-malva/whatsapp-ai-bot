# 🚀 WhatsApp AI Bot + 9Router + RAG

<div align="center">

![Node.js](https://img.shields.io/badge/Node.js-20+-green?style=for-the-badge\&logo=node.js)
![WhatsApp](https://img.shields.io/badge/WhatsApp-Bot-25D366?style=for-the-badge\&logo=whatsapp)
![AI](https://img.shields.io/badge/AI-Google%20Gemini-4285F4?style=for-the-badge&logo=google)
![Fallback](https://img.shields.io/badge/Fallback-9Router-blueviolet?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-orange?style=for-the-badge)

### 🤖 Smart WhatsApp AI Customer Service Bot

AI WhatsApp Bot dengan:

✨ RAG Knowledge Base
✨ Memory per User
✨ Multi AI Provider (Google GenAI + 9Router)
✨ Auto Fallback System
✨ Customer Service Personality
✨ Auto Typing
✨ Persistent Chat History
✨ Clean Modular Architecture

</div>

---

# ✨ Features

## 🤖 AI Customer Service

Bot berbicara seperti admin customer service asli:

* Ramah
* Natural
* Tidak terlalu robotik
* Bahasa Indonesia santai
* Responsive

---

## 🧠 Memory per User

Setiap nomor WhatsApp memiliki memory sendiri.

Bot dapat mengingat:

* history percakapan
* konteks sebelumnya
* pertanyaan sebelumnya

Disimpan otomatis ke:

```bash
memories/
```

---

## 📚 RAG Knowledge Base

Bot hanya menjawab berdasarkan data internal.

Folder knowledge:

```bash
data/
```

Contoh:

```bash
data/
├── company.txt
├── faq.txt
├── products.txt
```

Jika jawaban tidak ada di database:

```text
Maaf kak, informasi tersebut belum tersedia di database kami 🙏
```

---

## ⚡ Multi AI Provider via 9Router

Support berbagai model AI:

* Claude
* GPT
* Gemini
* DeepSeek
* GLM
* MiniMax
* Qwen
* dll

Contoh model:

```env
ROUTER9_MODEL=kr/claude-sonnet-4.5
```

atau:

```env
ROUTER9_MODEL=nvidia/minimaxai/minimax-m2.7
```

---

## 💬 WhatsApp Features

✅ QR Login
✅ Persistent Session
✅ Auto Typing
✅ Group Support
✅ Private Chat Support
✅ Commands
✅ Auto Cleanup Memory

---

# 📁 Project Structure

```bash
src/
├── config/
│   └── config.js
│
├── handlers/
│   └── message.handler.js
│
├── memory/
│   └── memory.service.js
│
├── services/
│   ├── ai.service.js
│   └── rag.service.js
│
└── utils/
    └── helpers.js

data/
memories/
index.js
.env
```

---

# ⚙️ Installation

## 1. Clone Repository

```bash
git clone https://github.com/Fattan-malva/whatsapp-ai-bot.git
```

---

## 2. Masuk Folder

```bash
cd whatsapp-ai-bot
```

---

## 3. Install Dependencies

```bash
npm install
```

---

# 📦 Dependencies

```bash
npm install whatsapp-web.js
npm install qrcode-terminal
npm install axios
npm install dotenv
npm install fs-extra
```

---

# 🔑 Environment Setup

Buat file:

```bash
.env
```

Isi:

```env
# AI Provider (default = google)
# Auto fallback to router9 if google fails
AI_PROVIDER=google

# Google AI Studio (default / primary)
# Get API key from: https://aistudio.google.com/apikey
GOOGLE_API_KEY=AIzaSyxxxxxxxxxxxxxxxx
GOOGLE_MODEL=gemini-2.5-flash

# 9Router (fallback)
ROUTER9_API_KEY=sk-xxxxxxxx
ROUTER9_BASE_URL=http://127.0.0.1:20128/v1
ROUTER9_MODEL=kr/claude-sonnet-4.5

MAX_HISTORY_PER_USER=20
```

---

# ⚡ Multi AI Provider

Bot support 2 AI provider dengan sistem **auto fallback**:

| Provider | Status | Fungsi |
| -------- | ------ | ------ |
| Google AI Studio (Gemini) | 🟢 **Default** | Primary AI |
| 9Router | 🟡 **Fallback** | Backup jika Google gagal |

Cara kerja:

1. Bot coba request ke **Google AI Studio** dulu (default)
2. Jika gagal (API key invalid, quota habis, error, dll)
3. **Otomatis switch ke 9Router** tanpa user tahu
4. History chat tetap nyambung

Konfigurasi provider di `.env`:

```env
AI_PROVIDER=google   # default
# AI_PROVIDER=router9  # jika ingin pakai 9router sebagai default
```

## 🔑 Google AI Studio

Ambil API key dari:
🔗 https://aistudio.google.com/apikey

Model yang didukung:

* `gemini-2.5-flash` (recommended, cepat & murah)
* `gemini-2.5-pro` (lebih pintar)
* `gemini-2.0-flash` (legacy)
* dll

```env
GOOGLE_API_KEY=AIzaSy...
GOOGLE_MODEL=gemini-2.5-flash
```

## 🔌 9Router (Fallback)

Support berbagai model AI:

* Claude
* GPT
* Gemini
* DeepSeek
* GLM
* MiniMax
* Qwen
* dll

```env
ROUTER9_MODEL=kr/claude-sonnet-4.5
```

atau:

```env
ROUTER9_MODEL=nvidia/minimaxai/minimax-m2.7
```

---

# 🚀 Run Bot

```bash
npm start
```

QR akan muncul:

```bash
📱 Scan QR berikut:
```

Scan menggunakan WhatsApp.

---

# 💬 Commands

| Command   | Function         |
| --------- | ---------------- |
| `/help`   | Bantuan          |
| `/ping`   | Cek bot          |
| `/memory` | Statistik memory |
| `/clear`  | Hapus memory     |

---

# 🧠 RAG System

Masukkan knowledge ke folder:

```bash
data/
```

Contoh:

## `data/company.txt`

```text
Jam operasional:
08:00 - 17:00 WIB

Alamat:
Jakarta Selatan
```

---

## Query

User:

```text
jam operasional
```

Bot:

```text
Jam operasional kami:
08:00 - 17:00 WIB 😊
```

---

# 🧹 Auto Memory Cleanup

Bot otomatis menghapus memory lama:

* lebih dari 7 hari
* membersihkan cache
* menjaga storage tetap ringan

---

# 🔥 Recommended Models

| Model                           | Use           |
| ------------------------------- | ------------- |
| `kr/claude-sonnet-4.5`          | Best quality  |
| `kr/glm-5`                      | Cheap & smart |
| `nvidia/minimaxai/minimax-m2.7` | Ultra cheap   |
| `oc/deepseek-v4-flash-free`     | Free          |
| `cu/gpt-5.3-codex`              | Coding        |

---

# 🛠 Tech Stack

* Node.js
* whatsapp-web.js
* 9Router
* OpenAI Compatible API
* Local RAG
* JSON Memory Storage

---

# 📸 Example

## User

```text
halo
```

## Bot

```text
👋 Halo kak, selamat datang!

Saya CS Assistant yang siap membantu 😊
```

---

# 🔐 Security

✅ Local memory storage
✅ No cloud database required
✅ Self hosted
✅ OpenAI compatible
✅ API key via ENV

---

# 📈 Future Features

* [ ] Vector Database
* [ ] Embedding Search
* [ ] Voice Message AI
* [ ] Image Understanding
* [ ] Admin Dashboard
* [ ] Multi Agent AI
* [ ] LangChain Integration
* [ ] PostgreSQL Memory
* [ ] Streaming Response
* [ ] Web Dashboard

---

# ❤️ Support

Jika project ini membantu:

⭐ Star repository
🍴 Fork repository
🛠 Contribute

---

# 📜 License

MIT License

---

<div align="center">

### 🚀 Built with Node.js + WhatsApp + 9Router AI

</div>
