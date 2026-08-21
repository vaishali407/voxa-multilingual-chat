import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, Volume2, Copy, CheckCheck, Users, LogOut, MessageSquare, 
  Sparkles, Circle, Hash, Phone, Mic, MicOff, PhoneOff, VolumeX, PhoneIncoming, Plus, Lock, UserCheck, Trash2
} from 'lucide-react';

import { io } from 'socket.io-client';
import { SUPPORTED_LANGUAGES } from '../utils/data';
import CallModal from '../components/CallModal';

const LANG_LOCALES = {
  en: 'en-US',
  hi: 'hi-IN',
  es: 'es-ES',
  fr: 'fr-FR',
  de: 'de-DE',
  ja: 'ja-JP',
  zh: 'zh-CN',
  ru: 'ru-RU',
  ar: 'ar-SA',
  pt: 'pt-BR',
  it: 'it-IT',
  ko: 'ko-KR',
  nl: 'nl-NL',
  tr: 'tr-TR',
  vi: 'vi-VN'
};

export default function DashboardPage() {
  const navigate = useNavigate();

  // User session
  const [username, setUsername] = useState('');
  const [nativeLang, setNativeLang] = useState('en');
  const [avatar, setAvatar] = useState('👤');

  // Real-time state
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [channels, setChannels] = useState([
    { id: 'global-lounge', name: 'global-lounge', type: 'channel' }
  ]);
  
  // Active Room state (Default: Global Lounge)
  const [activeRoom, setActiveRoom] = useState({
    id: 'global-lounge',
    name: 'global-lounge',
    type: 'channel'
  });

  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [typingUser, setTypingUser] = useState('');

  // Create Group Modal State
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');

  // WebRTC & Voice Calling State
  const [isCallOpen, setIsCallOpen] = useState(false);
  const [isCalling, setIsCalling] = useState(false);
  const [callUser, setCallUser] = useState(null);
  const [incomingCall, setIncomingCall] = useState(null);
  const [isMuted, setIsMuted] = useState(false);
  const [remoteStream, setRemoteStream] = useState(null);

  const peerConnectionRef = useRef(null);
  const localStreamRef = useRef(null);
  const iceCandidatesQueueRef = useRef([]);

  // Voice Recording / Speech-to-Text State
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);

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

    const rawUri = import.meta.env.VITE_SOCKET_URL || 
      (window.location.hostname === 'localhost' ? 'http://localhost:3000' : '/');
    const socketUri = rawUri.trim().replace(/\/$/, '');

    const socketInstance = io(socketUri, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay: 1000
    });

    const registerUserSession = () => {
      socketInstance.emit('register_user', {
        username: savedName,
        nativeLang: savedLang,
        avatar: savedAvatar
      });
    };

    socketInstance.on('connect', registerUserSession);
    if (socketInstance.connected) {
      registerUserSession();
    }

    socketInstance.on('registered', ({ user, channels: initialChannels, messages: initialMessages }) => {
      if (initialChannels && initialChannels.length > 0) {
        setChannels(initialChannels);
      }
      setMessages(initialMessages || []);
    });

    socketInstance.on('online_users_updated', ({ users }) => {
      setOnlineUsers(users || []);
    });

    socketInstance.on('channels_updated', ({ channels: updatedChannels }) => {
      setChannels(updatedChannels || []);
    });

    socketInstance.on('channel_deleted', ({ channelId }) => {
      setChannels(prev => prev.filter(c => c.id !== channelId));
      setActiveRoom(curr => {
        if (curr.id === channelId) {
          return { id: 'global-lounge', name: 'global-lounge', type: 'channel' };
        }
        return curr;
      });
    });


    socketInstance.on('room_joined', ({ roomId, messages: roomMessages }) => {
      setMessages(roomMessages || []);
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

    // --- WebRTC Voice Call Socket Events ---
    socketInstance.on('incoming_call', ({ signal, from, fromSocketId }) => {
      setIncomingCall({ signal, from, fromSocketId });
    });

    socketInstance.on('call_accepted', async ({ signal }) => {
      setIsCalling(false);
      if (peerConnectionRef.current && signal) {
        try {
          await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(signal));
          await processQueuedIceCandidates();
        } catch (e) {
          console.error("Error setting remote description:", e);
        }
      }
    });

    socketInstance.on('call_rejected', () => {
      alert("Call was declined.");
      cleanupCall();
    });

    socketInstance.on('ice_candidate', async ({ candidate }) => {
      if (candidate) {
        if (peerConnectionRef.current && peerConnectionRef.current.remoteDescription) {
          try {
            await peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(candidate));
          } catch (e) {
            console.error("Error adding ICE candidate:", e);
          }
        } else {
          iceCandidatesQueueRef.current.push(candidate);
        }
      }
    });

    socketInstance.on('call_ended', () => {
      cleanupCall();
    });


    setSocket(socketInstance);

    return () => {
      cleanupCall();
      socketInstance.disconnect();
    };
  }, [navigate]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // --- Speech-to-Text Recording Setup ---
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map(result => result[0].transcript)
          .join('');
        setInputText(transcript);
      };

      recognition.onerror = (err) => {
        console.warn("Speech recognition error:", err);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleSpeechRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition (voice-to-text) is not supported in this browser. Please try Chrome, Edge, or Safari.");
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      try {
        if (recognitionRef.current) {
          recognitionRef.current.lang = LANG_LOCALES[nativeLang] || 'en-US';
          recognitionRef.current.start();
        }
      } catch (err) {
        console.error("Failed to start speech recognition:", err);
      }
    }
  };

  // --- Discord Room Switching Logic ---
  const switchToRoom = (targetRoom) => {
    if (!socket || !targetRoom) return;
    setActiveRoom(targetRoom);
    setMessages([]);
    socket.emit('join_room', { roomId: targetRoom.id });
  };

  const openPrivateDM = (targetUser) => {
    if (!targetUser || !username) return;
    if (targetUser.username === username) return;

    const dmRoomId = `dm_${[username, targetUser.username].sort().join('_')}`;
    const dmRoom = {
      id: dmRoomId,
      name: targetUser.username,
      type: 'dm',
      targetUser
    };

    switchToRoom(dmRoom);
  };

  const deleteChannel = (e, channelId) => {
    e.stopPropagation();
    if (!socket || channelId === 'global-lounge') return;
    if (window.confirm("Are you sure you want to delete this group channel?")) {
      socket.emit('delete_channel', { channelId });
    }
  };

  const handleCreateGroupSubmit = (e) => {
    e.preventDefault();
    if (!newGroupName.trim() || !socket) return;

    socket.emit('create_channel', { name: newGroupName.trim() });
    const cleanName = newGroupName.trim().toLowerCase().replace(/\s+/g, "-");
    const groupId = `group-${cleanName}`;
    
    setNewGroupName('');
    setIsCreateGroupOpen(false);

    // Switch to newly created group room
    switchToRoom({
      id: groupId,
      name: cleanName,
      type: 'group'
    });
  };


  // --- WebRTC Peer Connection Helper Functions ---
  const getIceServers = () => {
    const iceServers = [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun2.l.google.com:19302' },
      { urls: 'stun:stun3.l.google.com:19302' },
      { urls: 'stun:stun4.l.google.com:19302' }
    ];

    const envTurnUrl = import.meta.env.VITE_TURN_URL;
    const envTurnUser = import.meta.env.VITE_TURN_USERNAME || 'openrelay';
    const envTurnPass = import.meta.env.VITE_TURN_CREDENTIAL || 'openrelay';

    if (envTurnUrl) {
      const urlsArr = envTurnUrl.split(',').map(u => u.trim());
      iceServers.push({
        urls: urlsArr,
        username: envTurnUser,
        credential: envTurnPass
      });
    } else {
      // Default public TURN relays for NAT Firewall bypass across different laptops/networks
      iceServers.push({
        urls: [
          'turn:openrelay.metered.ca:80',
          'turn:openrelay.metered.ca:443',
          'turn:openrelay.metered.ca:443?transport=tcp'
        ],
        username: 'openrelay',
        credential: 'openrelay'
      });
    }

    return iceServers;
  };

  const processQueuedIceCandidates = async () => {
    if (peerConnectionRef.current && peerConnectionRef.current.remoteDescription) {
      while (iceCandidatesQueueRef.current.length > 0) {
        const candidate = iceCandidatesQueueRef.current.shift();
        try {
          await peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (e) {
          console.warn("[WebRTC] Error adding queued ICE candidate:", e);
        }
      }
    }
  };

  const createPeerConnection = (targetSocketId) => {
    const pc = new RTCPeerConnection({
      iceServers: getIceServers(),
      iceCandidatePoolSize: 10
    });

    pc.onicecandidate = (event) => {
      if (event.candidate && socket && targetSocketId) {
        socket.emit('ice_candidate', {
          to: targetSocketId,
          candidate: event.candidate
        });
      }
    };

    pc.ontrack = (event) => {
      console.log("[WebRTC] Remote track received:", event.track, event.streams);
      if (event.streams && event.streams[0]) {
        setRemoteStream(event.streams[0]);
      } else if (event.track) {
        const stream = new MediaStream([event.track]);
        setRemoteStream(stream);
      }
    };

    pc.onconnectionstatechange = () => {
      console.log("[WebRTC] Peer Connection state:", pc.connectionState);
      if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
        console.warn("[WebRTC] Peer connection state changed to:", pc.connectionState);
      }
    };

    pc.oniceconnectionstatechange = () => {
      console.log("[WebRTC] ICE Connection state:", pc.iceConnectionState);
      if (pc.iceConnectionState === 'failed') {
        try {
          pc.restartIce();
        } catch (e) {
          console.warn("[WebRTC] Restart ICE error:", e);
        }
      }
    };

    return pc;
  };

  const startCallWithUser = async (targetUser) => {
    if (!socket || !targetUser) return;
    if (targetUser.username === username) {
      alert("You cannot call yourself.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } 
      });
      localStreamRef.current = stream;

      const targetSocketId = targetUser.socketId || targetUser.id;
      const pc = createPeerConnection(targetSocketId);
      peerConnectionRef.current = pc;

      stream.getTracks().forEach(track => pc.addTrack(track, stream));

      const offer = await pc.createOffer({
        offerToReceiveAudio: true
      });
      await pc.setLocalDescription(offer);

      setCallUser(targetUser);
      setIsCalling(true);
      setIsCallOpen(true);

      socket.emit('call_user', {
        userToCall: targetSocketId,
        signalData: offer,
        fromUser: { username, nativeLang, avatar, socketId: socket.id }
      });
    } catch (err) {
      console.error("Microphone access error for call:", err);
      alert("Microphone permission was denied. Please allow microphone access in your browser settings to make voice calls.");
      cleanupCall();
    }
  };

  const acceptIncomingCall = async () => {
    if (!incomingCall || !socket) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } 
      });
      localStreamRef.current = stream;

      const pc = createPeerConnection(incomingCall.fromSocketId);
      peerConnectionRef.current = pc;

      stream.getTracks().forEach(track => pc.addTrack(track, stream));

      await pc.setRemoteDescription(new RTCSessionDescription(incomingCall.signal));
      await processQueuedIceCandidates();

      const answer = await pc.createAnswer({
        offerToReceiveAudio: true
      });
      await pc.setLocalDescription(answer);

      setCallUser(incomingCall.from);
      setIsCallOpen(true);
      setIsCalling(false);

      socket.emit('answer_call', {
        to: incomingCall.fromSocketId,
        signalData: answer
      });

      setIncomingCall(null);
    } catch (err) {
      console.error("Microphone access error for accepting call:", err);
      alert("Microphone permission was denied. Please allow microphone access in your browser settings to accept voice calls.");
      cleanupCall();
    }
  };

  const rejectIncomingCall = () => {
    if (incomingCall && socket) {
      socket.emit('reject_call', { to: incomingCall.fromSocketId });
    }
    setIncomingCall(null);
  };

  const endActiveCall = () => {
    if (socket && callUser) {
      socket.emit('end_call', { to: callUser.socketId || callUser.id });
    }
    cleanupCall();
  };

  const cleanupCall = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
      localStreamRef.current = null;
    }
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }
    iceCandidatesQueueRef.current = [];
    setRemoteStream(null);
    setIsCallOpen(false);
    setIsCalling(false);
    setCallUser(null);
    setIsMuted(false);
  };



  const toggleMuteMic = () => {
    if (localStreamRef.current) {
      const audioTracks = localStreamRef.current.getAudioTracks();
      if (audioTracks.length > 0) {
        const nextState = !isMuted;
        audioTracks[0].enabled = !nextState;
        setIsMuted(nextState);
      }
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputText.trim() || !socket) return;

    const textToSend = inputText.trim();
    setInputText('');
    stopTyping();

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }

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
    cleanupCall();
    if (socket) socket.disconnect();
    navigate('/login');
  };

  const getLangFlag = (code) => {
    const matched = SUPPORTED_LANGUAGES.find(l => l.code === code);
    return matched ? matched.flag : '🌐';
  };

  return (
    <div className="h-screen bg-[#07111F] text-[#F5F1E8] flex overflow-hidden font-sans relative">
      
      {/* 1. DISCORD-LIKE LEFT SIDEBAR */}
      <aside className="w-80 bg-[#0D1B2A] border-r border-[#283B55] flex flex-col justify-between shrink-0">
        <div className="flex flex-col h-full overflow-hidden">
          
          {/* Prominent Logo Header */}
          <div className="p-5 border-b border-[#283B55] flex flex-col items-center justify-center bg-[#0B1726] shrink-0">
            <img 
              src="/logo.png" 
              alt="Voxa Logo" 
              className="h-16 w-auto object-contain filter drop-shadow-[0_0_16px_rgba(212,175,55,0.65)] brightness-125" 
            />
            <div className="mt-2 flex items-center gap-1.5 bg-[#14243B] text-[#D4AF37] text-[10px] px-3 py-0.5 rounded-full border border-[#283B55] font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Discord Multilingual Live</span>
            </div>
          </div>

          {/* User Profile Card */}
          <div className="p-3 m-3 bg-[#14243B] rounded-2xl border border-[#283B55] flex items-center gap-3 shrink-0">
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

          {/* Scrollable Navigation Sidebar */}
          <div className="flex-1 overflow-y-auto px-3 space-y-4 py-2 custom-scrollbar">
            
            {/* Global Lounge Room */}
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#B7C1D1]/60 font-semibold px-2 mb-1 block">
                PUBLIC CHANNELS
              </span>
              <button 
                onClick={() => switchToRoom({ id: 'global-lounge', name: 'global-lounge', type: 'channel' })}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-semibold transition-all ${
                  activeRoom.id === 'global-lounge' 
                    ? 'bg-[#D4AF37] text-[#07111F] shadow-[0_4px_15px_rgba(212,175,55,0.25)]' 
                    : 'text-[#B7C1D1] hover:bg-[#14243B]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Hash className="w-4 h-4" />
                  <span>global-lounge</span>
                </div>
                <span className="text-[10px] font-mono bg-[#07111F]/20 text-current px-2 py-0.5 rounded font-bold">PUBLIC</span>
              </button>
            </div>

            {/* Custom Groups Section */}
            <div>
              <div className="flex items-center justify-between px-2 mb-1">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#B7C1D1]/60 font-semibold">
                  GROUPS / CHANNELS
                </span>
                <button
                  onClick={() => setIsCreateGroupOpen(true)}
                  className="p-1 rounded-lg hover:bg-[#14243B] text-[#D4AF37] transition-all"
                  title="Create Group Channel"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-1">
                {channels.filter(c => c.id !== 'global-lounge').map((c) => (
                  <div
                    key={c.id}
                    onClick={() => switchToRoom(c)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                      activeRoom.id === c.id 
                        ? 'bg-[#14243B] text-[#D4AF37] border border-[#D4AF37]/50' 
                        : 'text-[#B7C1D1] hover:bg-[#14243B]/60'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Users className="w-4 h-4 text-[#D4AF37]" />
                      <span className="truncate">{c.name}</span>
                    </div>
                    <button
                      onClick={(e) => deleteChannel(e, c.id)}
                      className="p-1 text-[#B7C1D1]/50 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all"
                      title="Delete Group Channel"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

              </div>
            </div>

            {/* Private Direct Messages (DMs) */}
            <div>
              <div className="flex items-center justify-between px-2 mb-1">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#B7C1D1]/60 font-semibold">
                  DIRECT MESSAGES
                </span>
                <span className="text-xs font-mono text-[#D4AF37] bg-[#14243B] px-2 py-0.5 rounded-full border border-[#283B55]">
                  {onlineUsers.length}
                </span>
              </div>

              <div className="space-y-1">
                {onlineUsers.map((u) => {
                  const isSelf = u.username === username;
                  const dmRoomId = `dm_${[username, u.username].sort().join('_')}`;
                  const isDmActive = activeRoom.id === dmRoomId;

                  return (
                    <div 
                      key={u.id}
                      onClick={() => !isSelf && openPrivateDM(u)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-all ${
                        isSelf ? 'opacity-50 cursor-default' : 'cursor-pointer'
                      } ${isDmActive ? 'bg-[#14243B] border border-[#D4AF37]' : 'hover:bg-[#14243B]/60 text-[#B7C1D1]'}`}
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <div className="relative">
                          <span className="text-base">{u.avatar || "👤"}</span>
                          <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#0D1B2A]" />
                        </div>
                        <span className="truncate font-medium text-[#F5F1E8]">
                          {u.username} {isSelf && "(You)"}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className="text-[9px] font-mono bg-[#07111F] text-[#D4AF37] px-1.5 py-0.5 rounded border border-[#283B55]">
                          {getLangFlag(u.nativeLang)} {u.nativeLang.toUpperCase()}
                        </span>
                        {!isSelf && (
                          <button 
                            onClick={(e) => { e.stopPropagation(); startCallWithUser(u); }}
                            className="p-1.5 bg-[#14243B] hover:bg-[#D4AF37] text-[#D4AF37] hover:text-[#07111F] rounded-lg border border-[#283B55] transition-all"
                            title={`Voice Call ${u.username}`}
                          >
                            <Phone className="w-3.5 h-3.5" />
                          </button>
                        )}

                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Logout Footer */}
          <div className="p-3 border-t border-[#283B55] shrink-0">
            <button 
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 text-xs font-semibold text-[#B7C1D1] hover:text-rose-400 py-2 rounded-xl hover:bg-rose-500/10 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Leave Voxa</span>
            </button>
          </div>

        </div>
      </aside>

      {/* 2. MAIN CHAT AREA */}
      <main className="flex-1 flex flex-col bg-[#07111F] relative">
        
        {/* Discord Header */}
        <header className="px-6 py-4 bg-[#0D1B2A] border-b border-[#283B55] flex items-center justify-between z-10">
          <div>
            <div className="flex items-center gap-2">
              {activeRoom.type === 'channel' && <Hash className="w-5 h-5 text-[#D4AF37]" />}
              {activeRoom.type === 'group' && <Users className="w-5 h-5 text-[#D4AF37]" />}
              {activeRoom.type === 'dm' && <Lock className="w-5 h-5 text-emerald-400" />}
              <h2 className="font-brand text-lg font-bold text-[#F5F1E8]">
                {activeRoom.type === 'dm' ? `Direct Message with @${activeRoom.name}` : activeRoom.name}
              </h2>
            </div>
            <p className="text-xs text-[#B7C1D1] mt-0.5">
              {activeRoom.type === 'dm' 
                ? 'End-to-end Private Chat Stream • Auto-Translating' 
                : 'Automatic translation stream • Speaking in '
              }
              <span className="text-[#D4AF37] font-semibold">{getLangFlag(nativeLang)} {nativeLang.toUpperCase()}</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => {
                if (activeRoom.type === 'dm' && activeRoom.targetUser) {
                  startCallWithUser(activeRoom.targetUser);
                } else {
                  const targetUser = onlineUsers.find(u => u.username !== username);
                  if (targetUser) {
                    startCallWithUser(targetUser);
                  } else {
                    alert("No other users are currently online to call.");
                  }
                }
              }}
              className="flex items-center gap-2 bg-gradient-to-r from-[#D4AF37] to-[#E8C76A] hover:from-[#E8C76A] hover:to-[#D4AF37] text-[#07111F] font-bold text-xs px-4 py-2 rounded-xl shadow-[0_4px_15px_rgba(212,175,55,0.3)] transition-all cursor-pointer"
              title="Start Voice Call"
            >
              <Phone className="w-4 h-4" />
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
                    <div>{textToShow}</div>
                    {msg.isTranslated && msg.text && msg.text.trim().toLowerCase() !== textToShow.trim().toLowerCase() && (
                      <div className="mt-2 pt-2 border-t border-white/10 text-xs text-[#B7C1D1]/70 italic font-mono flex items-center justify-between gap-2 flex-wrap">
                        <span>Original: "{msg.text}"</span>
                        <span className="text-[10px] text-[#D4AF37] font-sans not-italic font-semibold px-2 py-0.5 rounded bg-[#D4AF37]/10 border border-[#D4AF37]/30 shrink-0">
                          ⚡ Auto-translated
                        </span>
                      </div>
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
        <footer className="p-4 bg-[#0D1B2A] border-t border-[#283B55] relative">
          {/* Active Voice Recording Status Banner */}
          {isListening && (
            <div className="max-w-5xl mx-auto mb-2 px-4 py-2 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-center gap-2 text-xs font-mono text-rose-400 animate-pulse">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
              <span>Listening in {nativeLang.toUpperCase()}... Speak into your microphone to convert speech to text.</span>
            </div>
          )}

          <form onSubmit={handleSendMessage} className="flex items-center gap-3 max-w-5xl mx-auto">
            {/* Voice-to-Text Recording Button */}
            <button
              type="button"
              onClick={toggleSpeechRecognition}
              className={`p-3.5 rounded-2xl border transition-all flex items-center justify-center shrink-0 ${
                isListening 
                  ? 'bg-rose-600 border-rose-400 text-white animate-pulse shadow-[0_0_15px_rgba(225,29,72,0.5)]' 
                  : 'bg-[#07111F] border-[#283B55] text-[#D4AF37] hover:bg-[#14243B] hover:border-[#D4AF37]'
              }`}
              title={isListening ? "Stop Voice Recording" : "Record Voice to Text"}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>

            <input 
              type="text"
              value={inputText}
              onChange={handleInputChange}
              placeholder={isListening ? "Listening... Speak now..." : `Message #${activeRoom.name} in ${nativeLang.toUpperCase()}...`}
              className="flex-1 bg-[#07111F] border border-[#283B55] rounded-2xl py-3.5 px-5 text-[#F5F1E8] placeholder-[#B7C1D1]/40 text-sm focus:outline-none focus:border-[#D4AF37] transition-all"
            />

            <button 
              type="submit"
              className="bg-gradient-to-r from-[#D4AF37] to-[#E8C76A] hover:from-[#E8C76A] hover:to-[#D4AF37] text-[#07111F] font-bold px-6 py-3.5 rounded-2xl shadow-[0_4px_15px_rgba(212,175,55,0.3)] transition-all flex items-center gap-2 text-sm shrink-0"
            >
              <span>Send</span>
              <Send className="w-4 h-4" />
            </button>
          </form>
        </footer>

      </main>

      {/* Create Group Modal */}
      {isCreateGroupOpen && (
        <div className="fixed inset-0 z-50 bg-[#07111F]/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0D1B2A] border border-[#283B55] rounded-3xl p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-[#F5F1E8] mb-2 flex items-center gap-2">
              <Users className="w-5 h-5 text-[#D4AF37]" />
              <span>Create New Group Channel</span>
            </h3>
            <p className="text-xs text-[#B7C1D1] mb-4">
              Enter a name for your group. Everyone on Voxa can join and chat with real-time auto-translation!
            </p>
            <form onSubmit={handleCreateGroupSubmit} className="space-y-4">
              <input 
                type="text"
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                placeholder="e.g. project-devs, gaming-lounge"
                className="w-full bg-[#07111F] border border-[#283B55] rounded-xl py-3 px-4 text-sm text-[#F5F1E8] focus:outline-none focus:border-[#D4AF37]"
                autoFocus
              />
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsCreateGroupOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#B7C1D1] hover:bg-[#14243B]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#D4AF37] hover:bg-[#E8C76A] text-[#07111F] font-bold rounded-xl text-xs shadow-md"
                >
                  Create Channel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Incoming Call Dialog Banner */}
      <AnimatePresence>
        {incomingCall && (
          <motion.div 
            initial={{ opacity: 0, y: -50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -50, scale: 0.95 }}
            className="fixed top-6 right-6 z-50 bg-[#0D1B2A] border-2 border-[#D4AF37] p-5 rounded-2xl shadow-2xl flex items-center gap-4 text-[#F5F1E8] max-w-sm"
          >
            <div className="w-12 h-12 rounded-full bg-[#14243B] border border-[#D4AF37] flex items-center justify-center text-2xl animate-bounce">
              {incomingCall.from?.avatar || "👤"}
            </div>
            <div className="flex-1 overflow-hidden">
              <h4 className="font-bold text-sm text-[#F5F1E8] truncate">{incomingCall.from?.username}</h4>
              <p className="text-xs text-[#D4AF37] font-mono flex items-center gap-1 mt-0.5">
                <PhoneIncoming className="w-3.5 h-3.5 animate-pulse text-emerald-400 shrink-0" />
                <span>Incoming Voice Call...</span>
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={acceptIncomingCall}
                className="p-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow-lg transition-all"
                title="Accept Call"
              >
                <Phone className="w-4 h-4" />
              </button>
              <button
                onClick={rejectIncomingCall}
                className="p-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl shadow-lg transition-all"
                title="Decline Call"
              >
                <PhoneOff className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Call Modal */}
      <CallModal
        isOpen={isCallOpen}
        onClose={endActiveCall}
        peerName={callUser?.username || "Voxa User"}
        peerAvatar={callUser?.avatar || "👤"}
        peerLang={callUser?.nativeLang || "en"}
        isCalling={isCalling}
        isMuted={isMuted}
        onToggleMute={toggleMuteMic}
        remoteStream={remoteStream}

      />

    </div>
  );
}
