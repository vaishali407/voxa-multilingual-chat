const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// Serve static frontend files from parent directory
app.use(express.static(path.join(__dirname, "../client/dist")));
app.use(express.static(path.join(__dirname, "../")));

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] }
});

// Supported Languages Map
const SUPPORTED_LANGUAGES = [
  { code: "en", name: "English", native: "English", flag: "🇺🇸" },
  { code: "hi", name: "Hindi", native: "हिन्दी", flag: "🇮🇳" },
  { code: "es", name: "Spanish", native: "Español", flag: "🇪🇸" },
  { code: "fr", name: "French", native: "Français", flag: "🇫🇷" },
  { code: "de", name: "German", native: "Deutsch", flag: "🇩🇪" },
  { code: "ja", name: "Japanese", native: "日本語", flag: "🇯🇵" },
  { code: "zh", name: "Chinese", native: "中文", flag: "🇨🇳" },
  { code: "ru", name: "Russian", native: "Русский", flag: "🇷🇺" },
  { code: "ar", name: "Arabic", native: "العربية", flag: "🇸🇦" },
  { code: "pt", name: "Portuguese", native: "Português", flag: "🇵🇹" },
  { code: "it", name: "Italian", native: "Italiano", flag: "🇮🇹" },
  { code: "ko", name: "Korean", native: "한국어", flag: "🇰🇷" },
  { code: "nl", name: "Dutch", native: "Nederlands", flag: "🇳🇱" },
  { code: "tr", name: "Turkish", native: "Türkçe", flag: "🇹🇷" },
  { code: "vi", name: "Vietnamese", native: "Tiếng Việt", flag: "🇻🇳" }
];

// Offline / Common Fallback Translation Dictionary
const FALLBACK_DICTIONARY = {
  "hello": { hi: "नमस्ते", es: "Hola", fr: "Bonjour", de: "Hallo", ja: "こんにちは", zh: "你好", ru: "Привет", ar: "مرحبا", pt: "Olá", it: "Ciao", ko: "안녕하세요" },
  "hi": { hi: "नमस्ते", es: "Hola", fr: "Salut", de: "Hallo", ja: "やあ", zh: "嗨", ru: "Привет", ar: "أهلا", pt: "Oi", it: "Ciao", ko: "안녕" },
  "how are you?": { hi: "आप कैसे हैं?", es: "¿Cómo estás?", fr: "Comment allez-vous?", de: "Wie geht es dir?", ja: "お元気ですか？", zh: "你好吗？", ru: "Как дела?", ar: "كيف حالك؟", pt: "Como você está?", it: "Come stai?", ko: "어떻게 지내세요?" },
  "good morning": { hi: "सुप्रभात", es: "Buenos días", fr: "Bonjour", de: "Guten Morgen", ja: "おはようございます", zh: "早安", ru: "Доброе утро", ar: "صباح الخير", pt: "Bom dia", it: "Buongiorno", ko: "좋은 आ침" },
  "thank you": { hi: "धन्यवाद", es: "Gracias", fr: "Merci", de: "Danke", ja: "ありがとう", zh: "谢谢", ru: "Спасибо", ar: "شكرا لك", pt: "Obrigado", it: "Grazie", ko: "감사합니다" },
  "welcome to voxa": { hi: "वॉक्सा में आपका स्वागत है", es: "Bienvenido a Voxa", fr: "Bienvenue sur Voxa", de: "Willkommen bei Voxa", ja: "Voxaへようこそ", zh: "欢迎使用 Voxa", ru: "Добро пожаловать в Voxa", ar: "مرحبا بك में فوكسا", pt: "Bem-vindo ao Voxa", it: "Benvenuto su Voxa", ko: "Voxa에 오신 것을 환영합니다" }
};

// Translation Cache
const translationCache = new Map();

/**
 * Automatic Invisible Translation Pipeline (Multi-Provider Engine)
 */
async function translateText(text, targetLang, sourceLang = "auto") {
  if (!text || text.trim() === "") return text;
  if (sourceLang === targetLang && sourceLang !== "auto") return text;

  const cleanText = text.trim();
  const cacheKey = `${sourceLang}:${targetLang}:${cleanText.toLowerCase()}`;

  if (translationCache.has(cacheKey)) {
    return translationCache.get(cacheKey);
  }

  // 1. Check Fallback Dictionary
  const lower = cleanText.toLowerCase();
  if (FALLBACK_DICTIONARY[lower] && FALLBACK_DICTIONARY[lower][targetLang]) {
    const cached = FALLBACK_DICTIONARY[lower][targetLang];
    translationCache.set(cacheKey, cached);
    return cached;
  }

  // 2. Primary Provider: Google Translate Free API Endpoint
  try {
    const sl = sourceLang || "auto";
    const gUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=${targetLang}&dt=t&q=${encodeURIComponent(cleanText)}`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    
    const res = await fetch(gUrl, { signal: controller.signal });
    clearTimeout(timeout);
    
    if (res.ok) {
      const data = await res.json();
      if (data && data[0] && Array.isArray(data[0])) {
        const translatedParts = data[0].map(item => item[0]).filter(Boolean);
        const translated = translatedParts.join("");
        if (translated && translated.trim() !== "") {
          translationCache.set(cacheKey, translated);
          return translated;
        }
      }
    }
  } catch (err) {
    console.warn("Google Translation provider warning:", err.message);
  }

  // 3. Backup Provider: Lingva Translate Engine
  try {
    const sl = sourceLang || "auto";
    const lingvaUrl = `https://lingva.ml/api/v1/${sl}/${targetLang}/${encodeURIComponent(cleanText)}`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    
    const res = await fetch(lingvaUrl, { signal: controller.signal });
    clearTimeout(timeout);
    
    if (res.ok) {
      const data = await res.json();
      if (data && data.translation) {
        translationCache.set(cacheKey, data.translation);
        return data.translation;
      }
    }
  } catch (err) {
    console.warn("Lingva Translation provider warning:", err.message);
  }

  // 4. Provider: MyMemory API
  try {
    const langPair = (sourceLang === "auto" || !sourceLang) ? `autodetect|${targetLang}` : `${sourceLang}|${targetLang}`;
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(cleanText)}&langpair=${langPair}`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);
    
    if (res.ok) {
      const data = await res.json();
      if (data.responseData && data.responseData.translatedText) {
        const translated = data.responseData.translatedText;
        if (!translated.includes("MYMEMORY WARNING")) {
          translationCache.set(cacheKey, translated);
          return translated;
        }
      }
    }
  } catch (err) {
    console.warn("MyMemory service warning:", err.message);
  }

  return cleanText;
}

// In-Memory Real-Time State
const users = new Map(); // socketId -> { id, username, avatar, nativeLang, status, room }
const channelsStore = new Map([
  ["global-lounge", { id: "global-lounge", name: "global-lounge", type: "channel" }]
]);
const messageStore = new Map([
  ["global-lounge", [
    {
      id: "msg-welcome-1",
      senderId: "system",
      senderName: "Voxa Bot 🤖",
      avatar: "🤖",
      text: "Welcome to Voxa! Messages you send are automatically translated into each user's native language.",
      sourceLang: "en",
      timestamp: new Date().toISOString(),
      readBy: []
    }
  ]]
]);

// Socket.IO Connection & Event Handlers
io.on("connection", (socket) => {
  console.log(`[User Connected] Socket ID: ${socket.id}`);

  // Register User Session
  socket.on("register_user", ({ username, nativeLang, avatar }) => {
    const user = {
      socketId: socket.id,
      id: socket.id,
      username: username || `User_${socket.id.slice(0, 4)}`,
      avatar: avatar || "👤",
      nativeLang: nativeLang || "en",
      status: "online",
      room: "global-lounge"
    };

    users.set(socket.id, user);
    socket.join(user.room);

    // Send registration confirmation, available channels, and fresh clean chat session
    socket.emit("registered", {
      user,
      channels: Array.from(channelsStore.values()),
      messages: []
    });

    // Broadcast updated online users list & channels
    broadcastOnlineUsers();
    broadcastChannels();

    socket.to("global-lounge").emit("system_message", {
      text: `${user.username} joined Voxa (${user.nativeLang.toUpperCase()})`,
      timestamp: new Date().toISOString()
    });
  });

  // Create Channel / Group
  socket.on("create_channel", ({ name }) => {
    if (!name || name.trim() === "") return;
    const cleanName = name.trim().toLowerCase().replace(/\s+/g, "-");
    const channelId = `group-${cleanName}`;

    if (!channelsStore.has(channelId)) {
      channelsStore.set(channelId, { id: channelId, name: cleanName, type: "group" });
    }

    broadcastChannels();
  });

  // Delete Channel / Group
  socket.on("delete_channel", ({ channelId }) => {
    if (!channelId || channelId === "global-lounge") return;

    if (channelsStore.has(channelId)) {
      channelsStore.delete(channelId);
      messageStore.delete(channelId);
    }

    broadcastChannels();
    io.emit("channel_deleted", { channelId });
  });


  // Join Room (Channel, Group, or DM)
  socket.on("join_room", ({ roomId }) => {
    const user = users.get(socket.id);
    if (!user || !roomId) return;

    const oldRoom = user.room;
    if (oldRoom) {
      socket.leave(oldRoom);
    }

    user.room = roomId;
    socket.join(roomId);

    socket.emit("room_joined", {
      roomId,
      messages: []
    });
  });


  // Automatic Translation Message Dispatcher (Isolated per Room)
  socket.on("send_message", async ({ text }) => {
    const sender = users.get(socket.id);
    if (!sender || !text || text.trim() === "") return;

    const roomId = sender.room || "global-lounge";
    const msgId = `msg-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    const originalText = text.trim();
    const timestamp = new Date().toISOString();

    const baseMessage = {
      id: msgId,
      senderId: sender.id,
      senderName: sender.username,
      avatar: sender.avatar,
      text: originalText,
      sourceLang: sender.nativeLang,
      timestamp,
      roomId,
      readBy: [sender.username]
    };

    // Save in room history
    const history = messageStore.get(roomId) || [];
    history.push(baseMessage);
    if (history.length > 200) history.shift();
    messageStore.set(roomId, history);

    // Deliver tailored version ONLY to socket recipients in this specific room
    const roomSockets = await io.in(roomId).fetchSockets();

    for (const targetSocket of roomSockets) {
      const recipient = users.get(targetSocket.id);
      const recipientLang = recipient ? recipient.nativeLang : "en";

      let textToDeliver = originalText;
      let isTranslated = false;

      if (recipient) {
        // Translate text into recipient's native language using auto-detection
        const translated = await translateText(originalText, recipientLang, sender.nativeLang || "auto");
        if (translated && translated.trim().toLowerCase() !== originalText.toLowerCase()) {
          textToDeliver = translated;
          isTranslated = true;
        }
      }

      targetSocket.emit("receive_message", {
        ...baseMessage,
        displayText: textToDeliver,
        isTranslated,
        targetLang: recipientLang
      });
    }
  });

  // Typing Indicator (Isolated per Room)
  socket.on("typing_start", () => {
    const user = users.get(socket.id);
    if (user && user.room) {
      socket.to(user.room).emit("user_typing", {
        userId: user.id,
        username: user.username,
        isTyping: true
      });
    }
  });

  socket.on("typing_stop", () => {
    const user = users.get(socket.id);
    if (user && user.room) {
      socket.to(user.room).emit("user_typing", {
        userId: user.id,
        username: user.username,
        isTyping: false
      });
    }
  });

  // --- WebRTC Voice Call Signaling ---
  socket.on("call_user", ({ userToCall, signalData, fromUser }) => {
    io.to(userToCall).emit("incoming_call", {
      signal: signalData,
      from: fromUser || users.get(socket.id),
      fromSocketId: socket.id
    });
  });

  socket.on("answer_call", ({ to, signalData }) => {
    io.to(to).emit("call_accepted", {
      signal: signalData,
      fromSocketId: socket.id
    });
  });

  socket.on("reject_call", ({ to }) => {
    io.to(to).emit("call_rejected", {
      fromSocketId: socket.id
    });
  });

  socket.on("ice_candidate", ({ to, candidate }) => {
    io.to(to).emit("ice_candidate", {
      candidate,
      fromSocketId: socket.id
    });
  });

  socket.on("end_call", ({ to }) => {
    io.to(to).emit("call_ended", {
      fromSocketId: socket.id
    });
  });

  // Disconnect
  socket.on("disconnect", () => {
    const user = users.get(socket.id);
    if (user) {
      users.delete(socket.id);
      broadcastOnlineUsers();
      io.to(user.room || "global-lounge").emit("system_message", {
        text: `${user.username} left the chat`,
        timestamp: new Date().toISOString()
      });
    }
  });
});

function broadcastOnlineUsers() {
  const onlineUsersList = Array.from(users.values()).map(u => ({
    id: u.id,
    socketId: u.socketId,
    username: u.username,
    avatar: u.avatar,
    nativeLang: u.nativeLang,
    status: u.status
  }));

  io.emit("online_users_updated", { users: onlineUsersList });
}

function broadcastChannels() {
  const channelsList = Array.from(channelsStore.values());
  io.emit("channels_updated", { channels: channelsList });
}

// REST APIs
app.get("/api/languages", (req, res) => {
  res.json({ success: true, languages: SUPPORTED_LANGUAGES });
});

app.get("/api/health", (req, res) => {
  res.json({ status: "online", activeUsers: users.size, timestamp: new Date().toISOString() });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`\n==================================================`);
  console.log(`🌌 VOXA Celestial Real-Time Server Live on Port ${PORT}`);
  console.log(`==================================================\n`);
});