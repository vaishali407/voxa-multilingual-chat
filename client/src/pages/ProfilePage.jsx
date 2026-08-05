import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Globe, User, Mail, Shield, Save, ArrowLeft } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../utils/data';

export default function ProfilePage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState(localStorage.getItem('voxa_username') || 'Vaishali Negi');
  const [avatar, setAvatar] = useState(localStorage.getItem('voxa_avatar') || '👩‍💻');
  const [targetLang, setTargetLang] = useState(localStorage.getItem('voxa_target_lang') || 'hi');
  const [bio, setBio] = useState('Building the future of multilingual communication with Voxa AI.');

  const AVATARS = ['👩‍💻', '👨‍💻', '👩‍🔬', '🦸‍♀️', '🤖', '🐱', '🦊', '🎨'];

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem('voxa_username', username);
    localStorage.setItem('voxa_avatar', avatar);
    localStorage.setItem('voxa_target_lang', targetLang);
    alert('Profile updated successfully!');
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-dark-950 text-slate-100 p-6 md:p-12">
      <div className="max-w-2xl mx-auto">
        
        {/* Top Header */}
        <div className="flex items-center gap-4 mb-8">
          <button 
            onClick={() => navigate('/dashboard')}
            className="p-2 rounded-xl bg-dark-900 border border-white/10 hover:bg-white/5 text-slate-300 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="font-brand text-3xl font-black editorial-gradient-text">User Profile</h1>
            <p className="text-slate-400 text-sm">Manage your profile & language preferences</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="glass-panel rounded-3xl p-8 border border-white/10 space-y-6">
          
          {/* Avatar Selector */}
          <div>
            <label className="block text-xs font-mono uppercase text-slate-400 mb-3">Avatar Icon</label>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-2xl bg-brand-600/30 border-2 border-brand-500 flex items-center justify-center text-3xl shadow-glow-indigo">
                {avatar}
              </div>
              <span className="text-sm text-slate-300">Select your avatar icon below</span>
            </div>

            <div className="grid grid-cols-8 gap-2">
              {AVATARS.map((emoji) => (
                <button 
                  key={emoji}
                  type="button"
                  onClick={() => setAvatar(emoji)}
                  className={`h-12 text-2xl rounded-xl flex items-center justify-center border transition-all ${avatar === emoji ? 'bg-brand-600/30 border-brand-500 scale-105 shadow-glow-indigo' : 'bg-dark-900 border-white/10 hover:border-white/20'}`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Full Name */}
          <div>
            <label className="block text-xs font-mono uppercase text-slate-400 mb-1.5">Display Name</label>
            <input 
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-dark-900 border border-white/10 rounded-xl py-3 px-4 text-slate-100 text-sm focus:outline-none focus:border-brand-500"
            />
          </div>

          {/* Native Language Preference */}
          <div>
            <label className="block text-xs font-mono uppercase text-slate-400 mb-1.5">Default Translation Language</label>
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

          {/* Bio */}
          <div>
            <label className="block text-xs font-mono uppercase text-slate-400 mb-1.5">Bio</label>
            <textarea 
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full bg-dark-900 border border-white/10 rounded-xl p-4 text-slate-100 text-sm focus:outline-none focus:border-brand-500 resize-none"
            />
          </div>

          <button 
            type="submit"
            className="flex items-center gap-2 bg-gradient-to-r from-brand-600 to-accent-cyan hover:from-brand-500 hover:to-accent-cyan text-white font-bold text-sm px-6 py-3.5 rounded-xl shadow-glow-indigo transition-all"
          >
            <Save className="w-4 h-4" />
            <span>Save Profile</span>
          </button>

        </form>

      </div>
    </div>
  );
}
