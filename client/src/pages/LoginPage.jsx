import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../utils/data';

export default function LoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [nativeLang, setNativeLang] = useState('en');

  const handleJoin = (e) => {
    e.preventDefault();
    if (!username.trim()) return;

    const userAvatars = ['👩‍💻', '👨‍💻', '👩‍🔬', '🦸‍♀️', '🤖', '🐱', '🦊', '🎨'];
    const randomAvatar = userAvatars[Math.floor(Math.random() * userAvatars.length)];

    localStorage.setItem('voxa_username', username.trim());
    localStorage.setItem('voxa_native_lang', nativeLang);
    localStorage.setItem('voxa_avatar', randomAvatar);

    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#07111F] flex items-center justify-center p-6 relative overflow-hidden font-sans">
      
      {/* Background Soft Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#D4AF37]/15 rounded-full blur-[160px] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md bg-[#0D1B2A] rounded-3xl p-8 border border-[#283B55] shadow-2xl relative z-10 text-center"
      >
        {/* Prominent Large Official Voxa Logo */}
        <div className="flex justify-center mb-6">
          <img 
            src="/logo.png" 
            alt="Voxa Logo" 
            className="h-32 md:h-36 w-auto object-contain filter drop-shadow-[0_0_20px_rgba(212,175,55,0.7)] brightness-125" 
          />
        </div>

        <h1 className="font-brand text-2xl font-bold text-[#F5F1E8] mb-1">
          Welcome to <span className="text-[#D4AF37]">Voxa</span>
        </h1>
        <p className="text-[#B7C1D1] text-xs mb-8 font-light">
          Real-time multilingual communication platform
        </p>

        <form onSubmit={handleJoin} className="space-y-6 text-left">
          
          {/* Name Field */}
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-[#B7C1D1] mb-2 font-medium">
              Your Name
            </label>
            <input 
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. Vaishali Negi"
              className="w-full bg-[#14243B] border border-[#283B55] rounded-2xl py-3.5 px-4 text-[#F5F1E8] placeholder-[#B7C1D1]/40 text-sm focus:outline-none focus:border-[#D4AF37] transition-all"
            />
          </div>

          {/* Native Language Selector */}
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-[#B7C1D1] mb-2 font-medium">
              I speak:
            </label>
            <select 
              value={nativeLang}
              onChange={(e) => setNativeLang(e.target.value)}
              className="w-full bg-[#14243B] border border-[#283B55] rounded-2xl py-3.5 px-4 text-[#F5F1E8] text-sm focus:outline-none focus:border-[#D4AF37] transition-all cursor-pointer"
            >
              {SUPPORTED_LANGUAGES.map(l => (
                <option key={l.code} value={l.code} className="bg-[#0D1B2A] text-[#F5F1E8]">
                  {l.flag} {l.name} ({l.native})
                </option>
              ))}
            </select>
          </div>

          {/* Join Voxa Button */}
          <button 
            type="submit"
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#D4AF37] to-[#E8C76A] hover:from-[#E8C76A] hover:to-[#D4AF37] text-[#07111F] font-bold text-sm py-4 rounded-2xl shadow-[0_4px_20px_rgba(212,175,55,0.35)] transition-all transform hover:-translate-y-0.5 mt-2"
          >
            <span>Join Voxa</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-[#283B55]/60 text-[11px] text-[#B7C1D1]/60 font-mono">
          Automatic real-time translation powered by Voxa AI Engine
        </div>

      </motion.div>
    </div>
  );
}
