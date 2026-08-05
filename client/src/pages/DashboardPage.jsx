import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, Volume2, Copy, CheckCheck, Users, LogOut, MessageSquare, 
  Sparkles, Circle, Hash, Phone, Mic, PhoneOff, MicOff, VolumeX 
} from 'lucide-react';
import { io } from 'socket.io-client';
import { SUPPORTED_LANGUAGES } from '../utils/data';

export default function DashboardPage() {
  const navigate = useNavigate();

  // User session
  const [username, setUsername] = useState('');
  const [nativeLang, setNativeLang] = useState('en');
  const [avatar, setAvatar] = useState('👤');

  // Real-time state
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [typingUser, setTypingUser] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);

  // Call modal
  const [isCallOpen, setIsCallOpen] = useState(false);
  const [callUser, setCallUser] = useState(null);
  const [callDuration, setCallDuration] = useState(0);

  const chatEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    const savedName = localStorage.getItem('voxa_username');
    const savedLang = localStorage.getItem('voxa_native_lang');
    const savedAvatar = localStorage.getItem('voxa_avatar') || '👤';

    if (!savedName || !savedLang) {
      navigate('/login');
      return;
    }

    setUsername(savedName);
    setNativeLang(savedLang);
    setAvatar(savedAvatar);

    const socketUri = window.location.hostname === 'localhost' ? 'http://localhost:3000' : '/';
    const socketInstance = io(socketUri, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5
    });

    socketInstance.on('connect', () => {
      socketInstance.emit('register_user', {
        username: savedName,
        nativeLang: savedLang,
        avatar: savedAvatar
      });
    });

    socketInstance.on('registered', ({ user, messages: initialMessages }) => {
      setMessages(initialMessages || []);
    });

    socketInstance.on('online_users_updated', ({ users }) => {
      setOnlineUsers(users || []);
    });

    socketInstance.on('receive_message', (msg) => {
      setMessages(prev => [...prev, msg]);
    });

    socketInstance.on('user_typing', ({ username: tUser, isTyping }) => {
      if (isTyping && tUser !== savedName) {
        setTypingUser(tUser);
      } else {
        setTypingUser('');
      }
    });

    socketInstance.on('system_message', ({ text, timestamp }) => {
      setMessages(prev => [...prev, {
        id: `sys-${Date.now()}`,
        senderName: 'System',
        displayText: text,
        isSystem: true,
        timestamp
      }]);
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, [navigate]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    let timer;
    if (isCallOpen) {
      timer = setInterval(() => setCallDuration(p => p + 1), 1000);
    } else {
      setCallDuration(0);
    }
    return () => clearInterval(timer);
  }, [isCallOpen]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputText.trim() || !socket) return;

    const textToSend = inputText.trim();
    setInputText('');
    stopTyping();

    socket.emit('send_message', { text: textToSend });
  };

  const handleInputChange = (e) => {
    setInputText(e.target.value);
    if (!socket) return;

    socket.emit('typing_start');
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(stopTyping, 2000);
  };

  const stopTyping = () => {
    if (socket) socket.emit('typing_stop');
  };

  const copyMessageText = (text) => {
    navigator.clipboard.writeText(text);
  };

  const listenMessageText = (text, lang) => {
    if (!('speechSynthesis' in window) || !text) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const matched = voices.find(v => v.lang.startsWith(lang || nativeLang)) || voices[0];
    if (matched) utterance.voice = matched;
    window.speechSynthesis.speak(utterance);
  };

  const handleLogout = () => {
    localStorage.removeItem('voxa_username');
    localStorage.removeItem('voxa_native_lang');
    if (socket) socket.disconnect();
    navigate('/login');
  };

  const getLangFlag = (code) => {
    const matched = SUPPORTED_LANGUAGES.find(l => l.code === code);
    return matched ? matched.flag : '🌐';
  };

  const startCallWithUser = (u) => {
    setCallUser(u);
    setIsCallOpen(true);
  };

  return (
    <div className="h-screen bg-[#07111F] text-[#F5F1E8] flex overflow-hidden font-sans">
      
      {/* 1. LEFT SIDEBAR */}
      <aside className="w-80 bg-[#0D1B2A] border-r border-[#283B55] flex flex-col justify-between shrink-0">
        <div>
          
          {/* Prominent Large Logo Header */}
          <div className="p-6 border-b border-[#283B55] flex flex-col items-center justify-center bg-[#0B1726]">
            <img 
              src="/logo.png" 
              alt="Voxa Logo" 
              className="h-20 w-auto object-contain filter drop-shadow-[0_0_16px_rgba(212,175,55,0.65)] brightness-125" 
            />
            <div className="mt-2 flex items-center gap-1.5 bg-[#14243B] text-[#D4AF37] text-[10px] px-3 py-1 rounded-full border border-[#283B55] font-mono">
              <span className="w-2 h-2 rounded-full bg-[#D4AF37] animate-pulse" />
              <span>Celestial Socket Live</span>
            </div>
          </div>

          {/* Current User Session Card */}
          <div className="p-4 m-4 bg-[#14243B] rounded-2xl border border-[#283B55] flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#07111F] border border-[#D4AF37] flex items-center justify-center text-xl shadow-[0_0_10px_rgba(212,175,55,0.2)]">
              {avatar}
            </div>
            <div className="flex-1 overflow-hidden">
              <span className="font-bold text-sm text-[#F5F1E8] block truncate">{username}</span>
              <span className="text-xs text-[#D4AF37] font-mono block">
                {getLangFlag(nativeLang)} {nativeLang.toUpperCase()}
              </span>
            </div>
          </div>

          {/* Global Rooms / Channels */}
          <div className="px-4 py-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#B7C1D1]/60 font-semibold px-2 mb-2 block">
              CHANNELS
            </span>
            <button className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-[#D4AF37] text-[#07111F] shadow-[0_4px_15px_rgba(212,175,55,0.25)]">
              <div className="flex items-center gap-2.5">
                <Hash className="w-4 h-4" />
                <span>global-lounge</span>
              </div>
              <span className="text-[10px] font-mono bg-[#07111F]/20 text-[#07111F] px-2 py-0.5 rounded-md font-bold">LIVE</span>
            </button>
          </div>

          {/* Dedicated Online Users Panel */}
          <div className="px-4 py-2 mt-4">
            <div className="flex items-center justify-between px-2 mb-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#B7C1D1]/60 font-semibold">
                ONLINE USERS
              </span>
              <span className="text-xs font-mono text-[#D4AF37] bg-[#14243B] px-2 py-0.5 rounded-full border border-[#283B55]">
                {onlineUsers.length}
              </span>
            </div>

            <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
              {onlineUsers.map((u) => (
                <div 
                  key={u.id}
                  onClick={() => setSelectedUser(u)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-all cursor-pointer ${selectedUser?.id === u.id ? 'bg-[#14243B] border border-[#D4AF37]/50' : 'hover:bg-[#14243B]/60 text-[#B7C1D1]'}`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <div className="relative">
                      <span className="text-lg">{u.avatar || "👤"}</span>
                      <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#0D1B2A]" />
                    </div>
                    <span className="truncate font-medium text-[#F5F1E8]">{u.username}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono bg-[#07111F] text-[#D4AF37] px-2 py-0.5 rounded border border-[#283B55]">
                      {getLangFlag(u.nativeLang)} {u.nativeLang.toUpperCase()}
                    </span>
                    {u.username !== username && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); startCallWithUser(u); }}
                        className="p-1 text-[#B7C1D1] hover:text-[#D4AF37]"
                        title="Voice Call"
                      >
                        <Phone className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Logout */}
        <div className="p-4 border-t border-[#283B55]">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 text-xs font-semibold text-[#B7C1D1] hover:text-rose-400 py-2.5 rounded-xl hover:bg-rose-500/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Leave Voxa</span>
          </button>
        </div>
      </aside>

      {/* 2. MAIN CHAT AREA */}
      <main className="flex-1 flex flex-col bg-[#07111F] relative">
        
        {/* Header */}
        <header className="px-6 py-4 bg-[#0D1B2A] border-b border-[#283B55] flex items-center justify-between z-10">
          <div>
            <div className="flex items-center gap-2">
              <Hash className="w-5 h-5 text-[#D4AF37]" />
              <h2 className="font-brand text-lg font-bold text-[#F5F1E8]">global-lounge</h2>
            </div>
            <p className="text-xs text-[#B7C1D1] mt-0.5">
              Automatic translation stream • Speaking in <span className="text-[#D4AF37] font-semibold">{getLangFlag(nativeLang)} {nativeLang.toUpperCase()}</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => startCallWithUser(onlineUsers.find(u => u.username !== username) || { username: 'Alex', avatar: '👨‍💻', nativeLang: 'es' })}
              className="flex items-center gap-2 bg-[#14243B] hover:bg-[#283B55] text-[#D4AF37] font-semibold text-xs px-4 py-2 rounded-xl border border-[#283B55] transition-all"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Voice Call</span>
            </button>
          </div>
        </header>

        {/* Message Stream */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          {messages.map((msg) => {
            if (msg.isSystem) {
              return (
                <div key={msg.id} className="text-center py-1">
                  <span className="text-[11px] font-mono text-[#B7C1D1]/60 bg-[#0D1B2A] px-3 py-1 rounded-full border border-[#283B55]">
                    {msg.displayText}
                  </span>
                </div>
              );
            }

            const isSelf = msg.senderName === username || msg.senderId === socket?.id;
            const textToShow = msg.displayText || msg.text;

            return (
              <motion.div 
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex items-start gap-3 max-w-2xl ${isSelf ? 'ml-auto flex-row-reverse' : ''}`}
              >
                <div className="w-9 h-9 rounded-full bg-[#0D1B2A] border border-[#283B55] flex items-center justify-center text-lg shrink-0">
                  {msg.avatar || "👤"}
                </div>

                <div className={`flex flex-col gap-1 ${isSelf ? 'items-end' : ''}`}>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-[#F5F1E8]">{msg.senderName}</span>
                    <span className="text-[10px] text-[#B7C1D1]/60 font-mono">
                      {new Date(msg.timestamp || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  {/* Message Bubble */}
                  <div className={`p-4 rounded-2xl border text-sm leading-relaxed ${isSelf ? 'bg-[#14243B] text-[#F5F1E8] border-[#D4AF37]/40 rounded-tr-none shadow-[0_4px_15px_rgba(0,0,0,0.3)]' : 'bg-[#0D1B2A] text-[#F5F1E8] border-[#283B55] rounded-tl-none'}`}>
                    {textToShow}
                    {msg.isTranslated && (
                      <span className="block text-[10px] text-[#D4AF37] font-mono mt-1 opacity-80">
                        ⚡ Auto-translated
                      </span>
                    )}
                  </div>

                  {/* Action Bar */}
                  <div className="flex items-center gap-3 opacity-60 hover:opacity-100 transition-opacity text-[11px] text-[#B7C1D1]">
                    <button onClick={() => listenMessageText(textToShow)} className="hover:text-[#D4AF37] flex items-center gap-1">
                      <Volume2 className="w-3 h-3" /> Listen
                    </button>
                    <button onClick={() => copyMessageText(textToShow)} className="hover:text-[#D4AF37] flex items-center gap-1">
                      <Copy className="w-3 h-3" /> Copy
                    </button>
                    {isSelf && (
                      <span className="text-[#D4AF37] flex items-center gap-0.5">
                        <CheckCheck className="w-3 h-3" /> Read
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
          <div ref={chatEndRef} />
        </div>

        {/* Typing Indicator */}
        <div className={`px-6 py-1 text-xs text-[#D4AF37] font-mono h-6 transition-all ${typingUser ? 'opacity-100' : 'opacity-0'}`}>
          {typingUser} is typing...
        </div>

        {/* Input Bar */}
        <footer className="p-4 bg-[#0D1B2A] border-t border-[#283B55]">
          <form onSubmit={handleSendMessage} className="flex items-center gap-3 max-w-5xl mx-auto">
            <input 
              type="text"
              value={inputText}
              onChange={handleInputChange}
              placeholder={`Type a message in ${nativeLang.toUpperCase()}...`}
              className="flex-1 bg-[#07111F] border border-[#283B55] rounded-2xl py-3.5 px-5 text-[#F5F1E8] placeholder-[#B7C1D1]/40 text-sm focus:outline-none focus:border-[#D4AF37] transition-all"
            />
            <button 
              type="submit"
              className="bg-gradient-to-r from-[#D4AF37] to-[#E8C76A] hover:from-[#E8C76A] hover:to-[#D4AF37] text-[#07111F] font-bold px-6 py-3.5 rounded-2xl shadow-[0_4px_15px_rgba(212,175,55,0.3)] transition-all flex items-center gap-2 text-sm"
            >
              <span>Send</span>
              <Send className="w-4 h-4" />
            </button>
          </form>
        </footer>

      </main>

      {/* Voice Call Modal */}
      {isCallOpen && callUser && (
        <div className="fixed inset-0 z-50 bg-[#07111F]/80 backdrop-blur-xl flex items-center justify-center p-6">
          <div className="w-full max-w-md bg-[#0D1B2A] rounded-3xl p-8 border border-[#283B55] text-center shadow-2xl">
            <div className="w-24 h-24 rounded-full bg-[#14243B] border-2 border-[#D4AF37] mx-auto mb-4 flex items-center justify-center text-4xl shadow-[0_0_20px_rgba(212,175,55,0.3)]">
              {callUser.avatar || "👤"}
            </div>
            <h3 className="font-brand text-xl font-bold text-[#F5F1E8]">{callUser.username}</h3>
            <span className="text-xs font-mono text-[#D4AF37] bg-[#14243B] px-3 py-1 rounded-full border border-[#283B55] inline-block my-2">
              WebRTC Encrypted Audio Call ({Math.floor(callDuration / 60)}:{(callDuration % 60).toString().padStart(2, '0')})
            </span>

            <div className="flex justify-center gap-6 mt-8">
              <button 
                onClick={() => setIsCallOpen(false)}
                className="w-14 h-14 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center shadow-lg shadow-rose-600/40"
              >
                <PhoneOff className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
