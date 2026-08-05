import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Settings, Volume2, Mic, Bell, Shield, ArrowLeft, Save } from 'lucide-react';

export default function SettingsPage() {
  const navigate = useNavigate();
  const [speechRate, setSpeechRate] = useState(1.0);
  const [autoPlaySpeech, setAutoPlaySpeech] = useState(false);
  const [browserNotifications, setBrowserNotifications] = useState(true);

  const handleSaveSettings = () => {
    alert("Audio & System preferences saved successfully!");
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
            <h1 className="font-brand text-3xl font-black editorial-gradient-text">System & AI Settings</h1>
            <p className="text-slate-400 text-sm">Configure Text-to-Speech voice synthesis & notifications</p>
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-8 border border-white/10 space-y-6">
          
          {/* Speech Rate */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-mono uppercase text-slate-400">🗣️ Text-to-Speech Rate</label>
              <span className="text-xs font-mono text-accent-cyan font-bold">{speechRate}x</span>
            </div>
            <input 
              type="range"
              min="0.5"
              max="2.0"
              step="0.1"
              value={speechRate}
              onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
              className="w-full accent-brand-500 cursor-pointer"
            />
          </div>

          {/* Auto Play Speech Toggle */}
          <div className="flex items-center justify-between py-3 border-y border-white/10">
            <div>
              <span className="font-semibold text-sm text-slate-200 block">🔊 Auto-Speak Incoming Messages</span>
              <span className="text-xs text-slate-400 block">Automatically synthesize voice playback for incoming translated text</span>
            </div>
            <input 
              type="checkbox"
              checked={autoPlaySpeech}
              onChange={(e) => setAutoPlaySpeech(e.target.checked)}
              className="w-5 h-5 accent-brand-500 cursor-pointer"
            />
          </div>

          {/* Browser Notifications */}
          <div className="flex items-center justify-between py-3 border-b border-white/10">
            <div>
              <span className="font-semibold text-sm text-slate-200 block">🔔 Real-time Push Notifications</span>
              <span className="text-xs text-slate-400 block">Notify when messages or WebRTC voice calls arrive</span>
            </div>
            <input 
              type="checkbox"
              checked={browserNotifications}
              onChange={(e) => setBrowserNotifications(e.target.checked)}
              className="w-5 h-5 accent-brand-500 cursor-pointer"
            />
          </div>

          <button 
            onClick={handleSaveSettings}
            className="flex items-center gap-2 bg-gradient-to-r from-brand-600 to-accent-cyan hover:from-brand-500 hover:to-accent-cyan text-white font-bold text-sm px-6 py-3.5 rounded-xl shadow-glow-indigo transition-all"
          >
            <Save className="w-4 h-4" />
            <span>Save Preferences</span>
          </button>

        </div>

      </div>
    </div>
  );
}
