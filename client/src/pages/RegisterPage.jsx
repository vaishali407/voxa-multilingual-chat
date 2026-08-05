import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Globe, User, Mail, Lock, ArrowRight, Sparkles } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../utils/data';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('Vaishali Negi');
  const [email, setEmail] = useState('vaishali@voxa.app');
  const [password, setPassword] = useState('••••••••');
  const [targetLang, setTargetLang] = useState('hi');
  const [avatar, setAvatar] = useState('👩‍💻');

  const AVATARS = ['👩‍💻', '👨‍💻', '👩‍🔬', '🦸‍♀️', '🤖', '🐱', '🦊', '🎨'];

  const handleRegister = (e) => {
    e.preventDefault();
    localStorage.setItem('voxa_username', username);
    localStorage.setItem('voxa_avatar', avatar);
    localStorage.setItem('voxa_target_lang', targetLang);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-dark-950 flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Blurs */}
      <div className="absolute top-1/3 right-1/3 w-[500px] h-[500px] bg-accent-cyan/15 rounded-full blur-[140px] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-lg glass-panel rounded-3xl p-8 border border-white/10 shadow-2xl relative z-10"
      >
        {/* Brand */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center text-white shadow-glow-indigo">
              <Globe className="w-5 h-5" />
            </div>
            <span className="font-brand text-2xl font-black tracking-wider editorial-gradient-text">VOXA</span>
          </Link>
          <h2 className="font-brand text-2xl font-bold text-slate-100">Create Your Voxa Account</h2>
          <p className="text-slate-400 text-sm mt-1">Join the real-time AI multilingual network</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          
          {/* Avatar Selector */}
          <div>
            <label className="block text-xs font-mono uppercase text-slate-400 mb-2">Choose Avatar</label>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {AVATARS.map((emoji) => (
                <button 
                  key={emoji}
                  type="button"
                  onClick={() => setAvatar(emoji)}
                  className={`h-10 text-xl rounded-xl flex items-center justify-center border transition-all ${avatar === emoji ? 'bg-brand-600/30 border-brand-500 scale-105 shadow-glow-indigo' : 'bg-dark-900 border-white/10 hover:border-white/20'}`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Full Name */}
          <div>
            <label className="block text-xs font-mono uppercase text-slate-400 mb-1.5">Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input 
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-dark-900 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-slate-100 text-sm focus:outline-none focus:border-brand-500"
                placeholder="Vaishali Negi"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-mono uppercase text-slate-400 mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input 
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-dark-900 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-slate-100 text-sm focus:outline-none focus:border-brand-500"
                placeholder="name@voxa.app"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-mono uppercase text-slate-400 mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input 
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-dark-900 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-slate-100 text-sm focus:outline-none focus:border-brand-500"
                placeholder="••••••••"
              />
            </div>
          </div>

          {/* Native Language Preference */}
          <div>
            <label className="block text-xs font-mono uppercase text-slate-400 mb-1.5">Preferred Native Language</label>
            <select 
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className="w-full bg-dark-900 border border-white/10 rounded-xl py-3 px-4 text-slate-100 text-sm focus:outline-none focus:border-brand-500"
            >
              {SUPPORTED_LANGUAGES.map(l => (
                <option key={l.code} value={l.code}>{l.flag} {l.name} ({l.native})</option>
              ))}
            </select>
          </div>

          <button 
            type="submit"
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-brand-600 to-accent-cyan hover:from-brand-500 hover:to-accent-cyan text-white font-bold py-3.5 rounded-xl shadow-glow-indigo transition-all transform hover:-translate-y-0.5 mt-2"
          >
            <span>Create Free Account</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-white/10 text-center text-xs text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="text-accent-cyan font-semibold hover:underline">
            Sign In
          </Link>
        </div>

      </motion.div>
    </div>
  );
}
