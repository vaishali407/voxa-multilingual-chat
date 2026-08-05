import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Globe, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';

export default function Navbar() {
  const navigate = useNavigate();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-panel border-b border-white/10 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-accent-cyan p-0.5 shadow-glow-indigo group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-dark-950 rounded-[10px] flex items-center justify-center">
              <Globe className="w-5 h-5 text-accent-cyan animate-pulse-glow" />
            </div>
          </div>
          <div>
            <span className="font-brand text-2xl font-black tracking-wider editorial-gradient-text">VOXA</span>
            <span className="block text-[10px] text-slate-400 uppercase tracking-widest font-mono">Multilingual Platform</span>
          </div>
        </Link>

        {/* Nav Links */}
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#playground" className="hover:text-white transition-colors flex items-center gap-1.5 text-accent-cyan">
            <Sparkles className="w-4 h-4" /> Live Demo
          </a>
          <a href="#languages" className="hover:text-white transition-colors">Supported Languages</a>
          <a href="#architecture" className="hover:text-white transition-colors">Architecture</a>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-4">
          <Link 
            to="/login"
            className="text-sm font-semibold text-slate-300 hover:text-white px-4 py-2 rounded-lg hover:bg-white/5 transition-all"
          >
            Sign In
          </Link>
          <button 
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 bg-gradient-to-r from-brand-600 to-brand-700 hover:from-brand-500 hover:to-brand-600 text-white font-semibold text-sm px-5 py-2.5 rounded-xl shadow-glow-indigo hover:shadow-indigo-500/50 transition-all transform hover:-translate-y-0.5"
          >
            <span>Launch App</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </nav>
  );
}
