/* ==========================================================================
   VOXA FRONTEND ENGINE
   Real-time Sockets, Multilingual Translation, Speech Recognition & Synthesis
   ========================================================================== */

(function () {
  // DOM Element References
  const connectionStatus = document.getElementById("connectionStatus");
  const statusText = document.getElementById("statusText");
  
  const usernameInput = document.getElementById("usernameInput");
  const myAvatar = document.getElementById("myAvatar");
  const myLangBadge = document.getElementById("myLangBadge");
  
  const roomList = document.getElementById("roomList");
  const roomCount = document.getElementById("roomCount");
  const membersList = document.getElementById("membersList");
  const onlineCount = document.getElementById("onlineCount");
  
  const currentRoomTitle = document.getElementById("currentRoomTitle");
  const currentRoomDesc = document.getElementById("currentRoomDesc");
  const targetLangSelect = document.getElementById("targetLang");
  const dualViewBtn = document.getElementById("dualViewBtn");
  
  const chatBox = document.getElementById("chatBox");
  const typingBar = document.getElementById("typingBar");
  const typingText = document.getElementById("typingText");
  
  const micBtn = document.getElementById("micBtn");
  const messageInput = document.getElementById("messageInput");
  const emojiBtn = document.getElementById("emojiBtn");
  const sendBtn = document.getElementById("sendBtn");
  
  const settingsModal = document.getElementById("settingsModal");
  const openSettingsBtn = document.getElementById("openSettingsBtn");
  const closeSettingsBtn = document.getElementById("closeSettingsBtn");
  const saveSettingsBtn = document.getElementById("saveSettingsBtn");
  
  const voiceSelect = document.getElementById("voiceSelect");
  const speechRate = document.getElementById("speechRate");
  const rateVal = document.getElementById("rateVal");
  const autoPlaySpeech = document.getElementById("autoPlaySpeech");
  const avatarGrid = document.getElementById("avatarGrid");

  // Application State
  const state = {
    username: localStorage.getItem("voxa_username") || "Vaishali",
    avatar: localStorage.getItem("voxa_avatar") || "👤",
    targetLang: localStorage.getItem("voxa_target_lang") || "hi",
    dualView: true,
    autoPlay: false,
    speechRate: 1.0,
    selectedVoice: null,
    currentRoom: "global-lounge",
    socketConnected: false,
    socket: null,
    messages: [],
    typingTimeout: null,
    isRecording: false,
    recognition: null
  };

  // Language Flag Map
  const LANG_FLAGS = {
    en: "🇺🇸", hi: "🇮🇳", es: "🇪🇸", fr: "🇫🇷", de: "🇩🇪",
    ja: "🇯🇵", zh: "🇨🇳", ru: "🇷🇺", ar: "🇸🇦", pt: "🇵🇹",
    it: "🇮🇹", ko: "🇰🇷", nl: "🇳🇱", tr: "🇹🇷", vi: "🇻🇳"
  };

  // Common Translation Fallback for Offline / Standalone Mode
  const OFFLINE_TRANSLATIONS = {
    "hi": "नमस्ते! वॉक्सा में आपका स्वागत है। (Voxa Standalone Mode)",
    "es": "¡Hola! Bienvenido a Voxa. (Voxa Standalone Mode)",
    "fr": "Bonjour! Bienvenue sur Voxa. (Voxa Standalone Mode)",
    "de": "Hallo! Willkommen bei Voxa. (Voxa Standalone Mode)",
    "ja": "こんにちは！Voxaへようこそ。(Voxa Standalone Mode)",
    "zh": "你好！欢迎使用 Voxa。(Voxa Standalone Mode)",
    "ru": "Привет! Добро пожаловать в Voxa. (Voxa Standalone Mode)",
    "ar": "مرحبا! أهلا بك في فوكسا. (Voxa Standalone Mode)"
  };

  /* ==========================================================================
     1. INITIALIZATION & SOCKET SETUP
     ========================================================================== */
  function init() {
    loadSavedPreferences();
    setupSpeechSynthesis();
    setupSpeechRecognition();
    setupEventListeners();
    connectSocket();
  }

  function loadSavedPreferences() {
    usernameInput.value = state.username;
    myAvatar.innerText = state.avatar;
    targetLangSelect.value = state.targetLang;
    updateUserLangBadge();
  }

  function updateUserLangBadge() {
    const flag = LANG_FLAGS[state.targetLang] || "🌐";
    myLangBadge.innerHTML = `<span class="flag">${flag}</span> <span class="lang-code">${state.targetLang.toUpperCase()}</span>`;
  }

  function updateConnectionStatus(online, text) {
    state.socketConnected = online;
    const dot = connectionStatus.querySelector(".status-dot");
    if (online) {
      dot.className = "status-dot online";
      statusText.innerText = text || "Live Server";
    } else {
      dot.className = "status-dot offline";
      statusText.innerText = text || "Offline Mode";
    }
  }

  function connectSocket() {
    updateConnectionStatus(false, "Connecting...");

    try {
      // Connect to voxa-server
      state.socket = io("http://localhost:3000", {
        transports: ["websocket", "polling"],
        timeout: 4000,
        reconnectionAttempts: 5
      });

      state.socket.on("connect", () => {
        console.log("[Socket Connected]");
        updateConnectionStatus(true, "Live Server");
        
        // Register user profile
        state.socket.emit("register_user", {
          username: state.username,
          avatar: state.avatar,
          targetLang: state.targetLang
        });
      });

      state.socket.on("registered", ({ user, rooms, currentRoomMessages }) => {
        renderRooms(rooms);
        renderMessages(currentRoomMessages);
      });

      state.socket.on("room_switched", ({ roomId, roomDetails, messages }) => {
        state.currentRoom = roomId;
        currentRoomTitle.innerText = roomDetails.name;
        currentRoomDesc.innerText = roomDetails.description;
        renderMessages(messages);
      });

      state.socket.on("receive_message", (msg) => {
        appendMessage(msg);
        if (state.autoPlay && msg.senderName !== state.username) {
          speakText(msg.translatedText || msg.text, state.targetLang);
        }
      });

      state.socket.on("room_users_updated", ({ users }) => {
        renderMembers(users);
      });

      state.socket.on("user_typing", ({ username, isTyping }) => {
        if (isTyping) {
          typingText.innerText = `${username} is typing...`;
          typingBar.classList.add("visible");
        } else {
          typingBar.classList.remove("visible");
        }
      });

      state.socket.on("system_message", ({ text }) => {
        appendSystemMessage(text);
      });

      state.socket.on("reaction_updated", ({ messageId, reactions }) => {
        updateMessageReactions(messageId, reactions);
      });

      state.socket.on("connect_error", () => {
        console.warn("[Socket Server Unavailable] Running in Client Standalone Mode.");
        updateConnectionStatus(false, "Standalone Mode");
        setupStandaloneFallback();
      });

    } catch (err) {
      console.warn("Socket initialization error:", err);
      updateConnectionStatus(false, "Standalone Mode");
      setupStandaloneFallback();
    }
  }

  function setupStandaloneFallback() {
    const defaultRooms = [
      { id: "global-lounge", name: "🌐 Global Lounge", description: "Public multilingual lounge" },
      { id: "tech-talk", name: "💻 Tech & Coding", description: "Discuss software & AI" },
      { id: "language-exchange", name: "🗣️ Language Exchange", description: "Practice languages" }
    ];
    renderRooms(defaultRooms);
    renderMembers([
      { username: state.username, avatar: state.avatar, targetLang: state.targetLang },
      { username: "Voxa Bot 🤖", avatar: "🤖", targetLang: "en" }
    ]);
    
    if (state.messages.length === 0) {
      state.messages = [
        {
          id: "standalone-welcome",
          senderName: "Voxa Bot 🤖",
          avatar: "🤖",
          text: "Welcome to Voxa Client Engine! Type any message and watch instant AI translation in action.",
          sourceLang: "en",
          translatedText: OFFLINE_TRANSLATIONS[state.targetLang] || "Welcome to Voxa Multilingual Engine!",
          targetLang: state.targetLang,
          timestamp: new Date().toISOString()
        }
      ];
      renderMessages(state.messages);
    }
  }

  /* ==========================================================================
     2. UI RENDERING FUNCTIONS
     ========================================================================== */
  function renderRooms(rooms) {
    roomCount.innerText = rooms.length;
    roomList.innerHTML = "";

    rooms.forEach(r => {
      const div = document.createElement("div");
      div.className = `room-item ${r.id === state.currentRoom ? 'active' : ''}`;
      div.innerHTML = `<span>${r.name}</span>`;
      div.onclick = () => switchRoom(r.id);
      roomList.appendChild(div);
    });
  }

  function switchRoom(roomId) {
    if (state.socketConnected && state.socket) {
      state.socket.emit("switch_room", { targetRoomId: roomId });
    } else {
      state.currentRoom = roomId;
      document.querySelectorAll(".room-item").forEach(el => el.classList.remove("active"));
      event.target.classList.add("active");
    }
  }

  function renderMembers(users) {
    onlineCount.innerText = users.length;
    membersList.innerHTML = "";

    users.forEach(u => {
      const flag = LANG_FLAGS[u.targetLang] || "🌐";
      const div = document.createElement("div");
      div.className = "member-item";
      div.innerHTML = `
        <span class="member-avatar">${u.avatar || "👤"}</span>
        <span class="member-name">${u.username}</span>
        <span class="member-lang">${flag} ${u.targetLang.toUpperCase()}</span>
      `;
      membersList.appendChild(div);
    });
  }

  function renderMessages(messages) {
    chatBox.innerHTML = "";
    state.messages = messages;
    messages.forEach(m => appendMessage(m, false));
    scrollToBottom();
  }

  function appendMessage(msg, scroll = true) {
    const isSelf = msg.senderName === state.username || msg.senderId === state.socket?.id;
    const timeStr = new Date(msg.timestamp || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const sourceFlag = LANG_FLAGS[msg.sourceLang] || "🌐";
    const targetFlag = LANG_FLAGS[msg.targetLang || state.targetLang] || "🌐";

    const wrapper = document.createElement("div");
    wrapper.className = `msg-wrapper ${isSelf ? 'self' : ''}`;
    wrapper.id = `msg-${msg.id}`;

    let translationHtml = "";
    if (state.dualView && (msg.translatedText || msg.text)) {
      const displayText = msg.translatedText || msg.text;
      translationHtml = `
        <div class="translation-block">
          <span class="lang-tag">${targetFlag} ${state.targetLang.toUpperCase()}</span>
          ${escapeHtml(displayText)}
        </div>
      `;
    }

    wrapper.innerHTML = `
      <div class="msg-avatar">${msg.avatar || "👤"}</div>
      <div class="msg-content-box">
        <div class="msg-meta">
          <span class="msg-sender">${escapeHtml(msg.senderName)}</span>
          <span class="msg-time">${timeStr}</span>
        </div>
        <div class="msg-bubble">
          <div><span class="lang-tag">${sourceFlag} ${msg.sourceLang ? msg.sourceLang.toUpperCase() : 'AUTO'}</span> ${escapeHtml(msg.text)}</div>
          ${translationHtml}
        </div>
        <div class="msg-actions">
          <button class="msg-action-btn speak-btn" title="Listen (TTS)">🔊 Listen</button>
          <button class="msg-action-btn copy-btn" title="Copy text">📋 Copy</button>
          <button class="msg-action-btn react-btn" title="React">❤️</button>
        </div>
      </div>
    `;

    // Action Listeners
    const speakBtn = wrapper.querySelector(".speak-btn");
    speakBtn.onclick = () => speakText(msg.translatedText || msg.text, state.targetLang);

    const copyBtn = wrapper.querySelector(".copy-btn");
    copyBtn.onclick = () => {
      navigator.clipboard.writeText(msg.translatedText || msg.text);
      copyBtn.innerText = "✓ Copied";
      setTimeout(() => copyBtn.innerText = "📋 Copy", 1500);
    };

    const reactBtn = wrapper.querySelector(".react-btn");
    reactBtn.onclick = () => {
      if (state.socketConnected && state.socket) {
        state.socket.emit("add_reaction", { messageId: msg.id, emoji: "❤️" });
      }
    };

    chatBox.appendChild(wrapper);
    if (scroll) scrollToBottom();
  }

  function appendSystemMessage(text) {
    const div = document.createElement("div");
    div.className = "system-msg";
    div.innerText = text;
    chatBox.appendChild(div);
    scrollToBottom();
  }

  function scrollToBottom() {
    chatBox.scrollTop = chatBox.scrollHeight;
  }

  function escapeHtml(text) {
    if (!text) return "";
    return text.replace(/[&<>"']/g, function(m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m];
    });
  }

  /* ==========================================================================
     3. MESSAGE SENDING & CLIENT TRANSLATION ENGINE
     ========================================================================== */
  async function handleSendMessage() {
    const text = messageInput.value.trim();
    if (!text) return;

    messageInput.value = "";
    stopTyping();

    if (state.socketConnected && state.socket) {
      state.socket.emit("send_message", {
        text,
        sourceLang: "auto"
      });
    } else {
      // Standalone mode: Instant client-side translation
      const msgId = `msg-${Date.now()}`;
      const selfMsg = {
        id: msgId,
        senderName: state.username,
        avatar: state.avatar,
        text,
        sourceLang: "en",
        translatedText: text,
        targetLang: state.targetLang,
        timestamp: new Date().toISOString()
      };
      appendMessage(selfMsg);

      // Simulate Bot Response translated
      setTimeout(async () => {
        const translatedBotMsg = await fetchClientTranslation(text, state.targetLang);
        const botMsg = {
          id: `msg-bot-${Date.now()}`,
          senderName: "Voxa Bot 🤖",
          avatar: "🤖",
          text: `Echo: ${text}`,
          sourceLang: "en",
          translatedText: translatedBotMsg,
          targetLang: state.targetLang,
          timestamp: new Date().toISOString()
        };
        appendMessage(botMsg);
      }, 600);
    }
  }

  async function fetchClientTranslation(text, targetLang) {
    try {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${targetLang}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (data.responseData?.translatedText) {
          return data.responseData.translatedText;
        }
      }
    } catch (e) {
      console.warn("Client translation fallback", e);
    }
    return OFFLINE_TRANSLATIONS[targetLang] || `[${targetLang.toUpperCase()}] ${text}`;
  }

  function handleTyping() {
    if (state.socketConnected && state.socket) {
      state.socket.emit("typing_start");
      clearTimeout(state.typingTimeout);
      state.typingTimeout = setTimeout(stopTyping, 2000);
    }
  }

  function stopTyping() {
    if (state.socketConnected && state.socket) {
      state.socket.emit("typing_stop");
    }
  }

  /* ==========================================================================
     4. SPEECH RECOGNITION (STT) & SYNTHESIS (TTS)
     ========================================================================== */
  function setupSpeechSynthesis() {
    if (!('speechSynthesis' in window)) return;

    function populateVoices() {
      const voices = window.speechSynthesis.getVoices();
      voiceSelect.innerHTML = "";
      voices.forEach(v => {
        const opt = document.createElement("option");
        opt.value = v.name;
        opt.innerText = `${v.name} (${v.lang})`;
        voiceSelect.appendChild(opt);
      });
    }

    populateVoices();
    if (speechSynthesis.onvoiceschanged !== undefined) {
      speechSynthesis.onvoiceschanged = populateVoices;
    }
  }

  function speakText(text, langCode) {
    if (!('speechSynthesis' in window) || !text) return;

    window.speechSynthesis.cancel(); // Stop ongoing speech

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = state.speechRate;

    const voices = window.speechSynthesis.getVoices();
    // Try to match language code or selected voice
    const matchedVoice = voices.find(v => v.lang.startsWith(langCode)) || voices[0];
    if (matchedVoice) utterance.voice = matchedVoice;

    window.speechSynthesis.speak(utterance);
  }

  function setupSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      micBtn.title = "Speech Recognition not supported on this browser";
      return;
    }

    state.recognition = new SpeechRecognition();
    state.recognition.continuous = false;
    state.recognition.interimResults = true;

    state.recognition.onstart = () => {
      state.isRecording = true;
      micBtn.classList.add("recording");
      messageInput.placeholder = "Listening to your voice...";
    };

    state.recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map(result => result[0].transcript)
        .join('');
      messageInput.value = transcript;
    };

    state.recognition.onerror = (err) => {
      console.warn("Speech recognition error:", err);
      stopRecording();
    };

    state.recognition.onend = () => {
      stopRecording();
    };
  }

  function toggleSpeechRecognition() {
    if (!state.recognition) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    if (state.isRecording) {
      state.recognition.stop();
    } else {
      state.recognition.start();
    }
  }

  function stopRecording() {
    state.isRecording = false;
    micBtn.classList.remove("recording");
    messageInput.placeholder = "Type a message in any language...";
  }

  /* ==========================================================================
     5. EVENT LISTENERS
     ========================================================================== */
  function setupEventListeners() {
    // Send Message
    sendBtn.onclick = handleSendMessage;
    messageInput.onkeydown = (e) => {
      if (e.key === "Enter") handleSendMessage();
      else handleTyping();
    };

    // Voice Dictation
    micBtn.onclick = toggleSpeechRecognition;

    // Target Language Selector Change
    targetLangSelect.onchange = (e) => {
      state.targetLang = e.target.value;
      localStorage.setItem("voxa_target_lang", state.targetLang);
      updateUserLangBadge();

      if (state.socketConnected && state.socket) {
        state.socket.emit("update_language", { targetLang: state.targetLang });
      }
    };

    // Dual View Toggle
    dualViewBtn.onclick = () => {
      state.dualView = !state.dualView;
      dualViewBtn.classList.toggle("active", state.dualView);
      renderMessages(state.messages);
    };

    // Edit Username
    usernameInput.onchange = (e) => {
      state.username = e.target.value.trim() || "Vaishali";
      localStorage.setItem("voxa_username", state.username);
    };

    // Settings Modal Controls
    openSettingsBtn.onclick = () => settingsModal.classList.add("open");
    closeSettingsBtn.onclick = () => settingsModal.classList.remove("open");
    saveSettingsBtn.onclick = () => {
      state.autoPlay = autoPlaySpeech.checked;
      state.speechRate = parseFloat(speechRate.value);
      settingsModal.classList.remove("open");
    };

    speechRate.oninput = (e) => {
      rateVal.innerText = `${e.target.value}x`;
    };

    // Avatar Selection Grid
    avatarGrid.querySelectorAll(".avatar-opt").forEach(btn => {
      btn.onclick = () => {
        avatarGrid.querySelectorAll(".avatar-opt").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        state.avatar = btn.innerText;
        myAvatar.innerText = state.avatar;
        localStorage.setItem("voxa_avatar", state.avatar);
      };
    });

    // Emoji Button Quick Insert
    emojiBtn.onclick = () => {
      const emojis = ["😊", "🚀", "🌍", "👍", "🎉", "🔥", "❤️", "💡"];
      const randEmoji = emojis[Math.floor(Math.random() * emojis.length)];
      messageInput.value += ` ${randEmoji} `;
      messageInput.focus();
    };
  }

  // Run Initialization on Page Load
  window.addEventListener("DOMContentLoaded", init);
})();