import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { PhoneOff, Mic, MicOff, Volume2, VolumeX, Sparkles } from 'lucide-react';

export default function CallModal({ 
  isOpen, 
  onClose, 
  peerName = "Alex", 
  peerAvatar = "👤", 
  peerLang = "EN",
  isCalling = false,
  isMuted = false,
  onToggleMute,
  remoteStream
}) {
  const [callDuration, setCallDuration] = useState(0);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const audioRef = useRef(null);

  useEffect(() => {
    let timer;
    if (isOpen && !isCalling) {
      timer = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    } else {
      setCallDuration(0);
    }
    return () => clearInterval(timer);
  }, [isOpen, isCalling]);

  // Bind and play remote audio stream when stream or modal state changes
  useEffect(() => {
    if (audioRef.current && remoteStream) {
      audioRef.current.srcObject = remoteStream;
      audioRef.current.play().catch(err => {
        console.warn("Audio autoplay blocked by browser, user gesture needed:", err);
      });
    }
  }, [remoteStream, isOpen]);

  if (!isOpen) return null;

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleToggleSpeaker = () => {
    setIsSpeakerOn(prev => {
      const next = !prev;
      if (audioRef.current) {
        audioRef.current.muted = !next;
      }
      return next;
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#07111F]/85 backdrop-blur-xl flex items-center justify-center p-6">
      {/* Hidden audio element for WebRTC remote audio playback */}
      <audio ref={audioRef} autoPlay playsInline />

      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="w-full max-w-md bg-[#0D1B2A] rounded-3xl p-8 border border-[#283B55] shadow-2xl flex flex-col items-center text-center relative overflow-hidden"
      >
        {/* Background Glow */}
        <div className="absolute -top-20 -left-20 w-60 h-60 bg-[#D4AF37]/10 rounded-full blur-[90px] pointer-events-none" />

        {/* Status Badge */}
        <div className="flex items-center gap-2 bg-[#14243B] text-[#D4AF37] text-xs px-3.5 py-1.5 rounded-full border border-[#283B55] font-mono mb-6">
          <span className={`w-2 h-2 rounded-full ${isCalling ? 'bg-amber-400 animate-bounce' : 'bg-emerald-400 animate-pulse'}`} />
          <span>
            {isCalling ? 'Calling user...' : `WebRTC Encrypted Call (${formatTime(callDuration)})`}
          </span>
        </div>

        {/* Peer Avatar & Visualizer Wave */}
        <div className="relative mb-6">
          {!isCalling && (
            <div className="absolute inset-0 rounded-full bg-[#D4AF37]/20 animate-ping scale-125" />
          )}
          <div className="w-28 h-28 rounded-full bg-[#07111F] border-4 border-[#D4AF37] flex items-center justify-center text-5xl relative z-10 shadow-[0_0_25px_rgba(212,175,55,0.3)]">
            {peerAvatar}
          </div>
        </div>

        <h3 className="font-brand text-2xl font-bold text-[#F5F1E8] mb-1">{peerName}</h3>
        <span className="text-xs font-mono uppercase bg-[#14243B] border border-[#283B55] text-[#D4AF37] px-3 py-1 rounded-full mb-6">
          Native Language: {peerLang.toUpperCase()}
        </span>

        {/* Live Audio Indicator Box */}
        <div className="w-full bg-[#07111F]/80 border border-[#283B55] rounded-2xl p-4 mb-8 text-left">
          <div className="flex items-center gap-2 text-xs font-mono text-[#D4AF37] uppercase mb-1">
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Voice Channel Active</span>
          </div>
          <p className="text-xs text-[#B7C1D1] italic">
            {isCalling ? 'Ringing peer... Waiting for response.' : 'Real-time WebRTC audio connection established.'}
          </p>
        </div>

        {/* Controls Bar */}
        <div className="flex items-center gap-6">
          {/* Mic Mute */}
          <button 
            onClick={onToggleMute}
            className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl transition-all ${
              isMuted 
                ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30' 
                : 'bg-[#14243B] border border-[#283B55] text-[#F5F1E8] hover:border-[#D4AF37]'
            }`}
            title={isMuted ? "Unmute Mic" : "Mute Mic"}
          >
            {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
          </button>

          {/* End Call */}
          <button 
            onClick={onClose}
            className="w-16 h-16 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center shadow-lg shadow-rose-600/40 transition-all transform hover:scale-105"
            title="End Call"
          >
            <PhoneOff className="w-7 h-7" />
          </button>

          {/* Speaker Toggle */}
          <button 
            onClick={handleToggleSpeaker}
            className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl transition-all ${
              !isSpeakerOn 
                ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30' 
                : 'bg-[#14243B] border border-[#283B55] text-[#F5F1E8] hover:border-[#D4AF37]'
            }`}
            title={isSpeakerOn ? "Disable Speaker" : "Enable Speaker"}
          >
            {!isSpeakerOn ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
