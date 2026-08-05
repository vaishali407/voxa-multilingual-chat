import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { PhoneOff, Mic, MicOff, Volume2, VolumeX, Sparkles, Activity } from 'lucide-react';

export default function CallModal({ isOpen, onClose, peerName = "Alex Chen", peerAvatar = "👨‍💻", peerLang = "ZH" }) {
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const [callDuration, setCallDuration] = useState(0);
  const [transcription, setTranscription] = useState("Live AI translation active for this call stream...");

  useEffect(() => {
    let timer;
    if (isOpen) {
      timer = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    } else {
      setCallDuration(0);
    }
    return () => clearInterval(timer);
  }, [isOpen]);

  if (!isOpen) return null;

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xl flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="w-full max-w-lg glass-panel rounded-3xl p-8 border border-white/10 shadow-2xl flex flex-col items-center text-center relative overflow-hidden"
      >
        {/* Background Glow */}
        <div className="absolute -top-20 -left-20 w-60 h-60 bg-brand-600/20 rounded-full blur-[90px] pointer-events-none" />

        {/* Status Badge */}
        <div className="flex items-center gap-2 bg-emerald-500/10 text-emerald-400 text-xs px-3 py-1 rounded-full border border-emerald-500/20 font-mono mb-6">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>WebRTC Audio Call Connected ({formatTime(callDuration)})</span>
        </div>

        {/* Peer Avatar & Visualizer Wave */}
        <div className="relative mb-6">
          {/* Animated Waveform rings */}
          <div className="absolute inset-0 rounded-full bg-brand-500/20 animate-ping scale-125" />
          <div className="w-28 h-28 rounded-full bg-dark-900 border-4 border-brand-500 flex items-center justify-center text-5xl relative z-10 shadow-glow-indigo">
            {peerAvatar}
          </div>
        </div>

        <h3 className="font-brand text-2xl font-bold text-slate-100 mb-1">{peerName}</h3>
        <span className="text-xs font-mono uppercase bg-dark-900 border border-white/10 text-accent-cyan px-2.5 py-0.5 rounded-full mb-6">
          Speaking: {peerLang}
        </span>

        {/* Live Speech Transcription Box */}
        <div className="w-full bg-dark-950/80 border border-white/10 rounded-2xl p-4 mb-8 text-left">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-400 uppercase mb-1">
            <Sparkles className="w-3.5 h-3.5 text-accent-cyan" />
            <span>Real-time Speech Transcription (Target: HI/EN)</span>
          </div>
          <p className="text-sm text-slate-300 italic font-light">
            "{transcription}"
          </p>
        </div>

        {/* Controls Bar */}
        <div className="flex items-center gap-6">
          
          {/* Mic Mute */}
          <button 
            onClick={() => setIsMuted(!isMuted)}
            className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl transition-all ${isMuted ? 'bg-rose-500 text-white' : 'bg-dark-900 border border-white/10 text-slate-200 hover:bg-white/10'}`}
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
            onClick={() => setIsSpeakerOn(!isSpeakerOn)}
            className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl transition-all ${!isSpeakerOn ? 'bg-rose-500 text-white' : 'bg-dark-900 border border-white/10 text-slate-200 hover:bg-white/10'}`}
            title={isSpeakerOn ? "Disable Speaker" : "Enable Speaker"}
          >
            {!isSpeakerOn ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
          </button>

        </div>

      </motion.div>
    </div>
  );
}
