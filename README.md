# 🌍 Voxa – AI Multilingual Communication Platform

**Voxa** is a luxury, production-ready AI-powered multilingual communication platform inspired by Apple, Linear, Discord, and Notion design principles. It allows individuals and global teams to communicate seamlessly across language barriers with auto-translation, voice dictation, speech synthesis, and WebRTC audio calls.

---

## ✨ Features Overview

* 🌐 **Real-time Socket Multilingual Translation**: Auto-translates messages into each user's preferred language upon delivery.
* 👥 **Dual-View Rendering**: Displays original text alongside translated text with language flags (e.g. 🇺🇸 EN -> 🇮🇳 HI).
* 🎙️ **Speech Recognition (STT)**: Built-in voice dictation transcribes speech into text in real-time.
* 🔊 **Text-to-Speech (TTS)**: Synthesizes voice audio playback in recipient accents with adjustable speech rates.
* 📞 **WebRTC Audio Calls**: Peer-to-peer voice calling with waveform animations and live speech transcription previews.
* 🎨 **Luxury Dark UI**: Linear/Apple-inspired glassmorphic aesthetics, glowing badges, and smooth Framer Motion micro-interactions.
* 🗄️ **MongoDB & Redis Caching Ready**: Optimized schemas for Users, Channels, Messages, Calls, and Notifications.

---

## 🛠️ Tech Stack

* **Frontend**: React 18, Vite, Tailwind CSS, Framer Motion, Lucide Icons, React Router v6
* **Backend**: Node.js, Express.js, Socket.IO, Mongoose / MongoDB
* **Real-Time Communication**: Socket.IO WebSockets & WebRTC P2P
* **AI & Speech**: Web Speech API, MyMemory API, Lingva Translate Engine

---

## 📂 Project Structure

```
VOXA-multilingual-chat-app/
├── client/                     # React Frontend App (Vite + Tailwind)
│   ├── src/
│   │   ├── components/         # Reusable UI components & CallModal
│   │   ├── pages/              # LandingPage, LoginPage, RegisterPage, DashboardPage, Profile, Settings
│   │   ├── utils/              # Supported languages & mock data
│   │   └── index.css           # Custom glassmorphic styling system
│   ├── package.json
│   └── vercel.json             # Vercel deployment config
│
├── voxa-server/                # Express & Socket.IO Backend Server
│   ├── src/
│   │   ├── config/             # DB connection
│   │   └── models/             # Mongoose schemas (User, Chat, Message, Call, Notification)
│   ├── server.js               # Core Express & Socket.IO server engine
│   └── package.json
│
├── render.yaml                 # Render.com deployment config
└── README.md
```

---

## ⚙️ How to Run Locally

### 1️⃣ Start Backend Server
```bash
cd voxa-server
npm install
node server.js
```
* Backend starts at `http://localhost:3000`

### 2️⃣ Start React Frontend
```bash
cd client
npm install
npm run dev
```
* React App starts at `http://localhost:5173`

---

## 🌐 Public Internet Sharing & Deployment

### Option A: 1-Minute Public Tunnel (Instant)
```bash
npx localtunnel --port 3000
```

### Option B: Cloud Production Deployment
1. **Frontend (React)**: Import `client/` into **Vercel** (`npm run build`).
2. **Backend (Node.js)**: Import `voxa-server/` into **Render** using `render.yaml`.
3. **Database**: Link `MONGO_URI` to a free cluster on **MongoDB Atlas**.
