import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Languages, MessageSquare, Mic, Volume2, ShieldCheck } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../utils/data';

export default function LandingPage() {
  const navigate = useNavigate();
  const [demoInput, setDemoInput] = useState("Hello! Welcome to Voxa real-time AI communication platform.");
  const [demoLang, setDemoLang] = useState("hi");
  const [demoOutput, setDemoOutput] = useState("नमस्ते! वॉक्स रीयल-टाइम AI संचार प्लेटफॉर्म में आपका स्वागत है।");
  const [isTranslating, setIsTranslating] = useState(false);

  const handleTranslateDemo = async () => {
    setIsTranslating(true);
    try {
      const res = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(demoInput)}&langpair=en|${demoLang}`
      );
      const data = await res.json();
      if (data.responseData?.translatedText) {
        setDemoOutput(data.responseData.translatedText);
      } else {
        setDemoOutput(`[${demoLang.toUpperCase()}] ${demoInput}`);
      }
    } catch (e) {
      setDemoOutput(`[${demoLang.toUpperCase()}] ${demoInput}`);
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07111F] text-[#F5F1E8] font-sans selection:bg-[#D4AF37] selection:text-[#07111F]">
      
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#0D1B2A]/90 backdrop-blur-md border-b border-[#283B55] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="Voxa Logo" className="h-12 w-auto object-contain filter drop-shadow-[0_0_12px_rgba(212,175,55,0.6)] brightness-125" />
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate('/login')}
              className="bg-gradient-to-r from-[#D4AF37] to-[#E8C76A] hover:from-[#E8C76A] hover:to-[#D4AF37] text-[#07111F] font-bold text-sm px-5 py-2.5 rounded-xl shadow-[0_4px_15px_rgba(212,175,55,0.3)] transition-all transform hover:-translate-y-0.5 flex items-center gap-2"
            >
              <span>Join Voxa</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-36 pb-24 px-6 relative overflow-hidden text-center">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#D4AF37]/10 rounded-full blur-[160px] pointer-events-none" />

        <div className="max-w-5xl mx-auto relative z-10">
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#14243B] border border-[#283B55] text-[#D4AF37] text-xs font-semibold uppercase tracking-widest mb-8"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Invisible Real-Time Multilingual Engine</span>
          </motion.div>

          {/* Large Hero Logo */}
          <div className="flex justify-center mb-6">
            <img 
              src="/logo.png" 
              alt="Voxa" 
              className="h-44 md:h-56 w-auto object-contain filter drop-shadow-[0_0_30px_rgba(212,175,55,0.75)] brightness-125" 
            />
          </div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="font-brand text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6 leading-tight text-[#F5F1E8]"
          >
            Speak Your Native Tongue. <br />
            <span className="text-[#D4AF37]">Understand the World.</span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-base md:text-lg text-[#B7C1D1] max-w-2xl mx-auto font-light mb-10 leading-relaxed"
          >
            Voxa translates messages automatically into each user's native language. Speak naturally in your language, while recipients receive your words in theirs.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button 
              onClick={() => navigate('/login')}
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-[#D4AF37] to-[#E8C76A] hover:from-[#E8C76A] hover:to-[#D4AF37] text-[#07111F] font-bold text-base px-8 py-4 rounded-2xl shadow-[0_4px_20px_rgba(212,175,55,0.35)] transition-all transform hover:-translate-y-0.5"
            >
              <span>Join Voxa Now</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </motion.div>

        </div>
      </section>

      {/* Live Playground */}
      <section className="py-16 px-6 bg-[#0D1B2A] border-y border-[#283B55]">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="font-brand text-2xl md:text-3xl font-bold text-[#F5F1E8]">Test Automatic Translation</h2>
            <p className="text-[#B7C1D1] text-xs md:text-sm mt-1">Type any phrase to preview Voxa's instant translation pipeline.</p>
          </div>

          <div className="bg-[#14243B] rounded-3xl p-6 md:p-8 border border-[#283B55]">
            <div className="grid md:grid-cols-2 gap-6">
              
              <div>
                <label className="block text-xs font-mono uppercase text-[#B7C1D1] mb-2 font-medium">Your Input (English)</label>
                <textarea 
                  value={demoInput}
                  onChange={(e) => setDemoInput(e.target.value)}
                  rows={4}
                  className="w-full bg-[#07111F] border border-[#283B55] rounded-2xl p-4 text-[#F5F1E8] text-sm focus:outline-none focus:border-[#D4AF37] resize-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-mono uppercase text-[#B7C1D1] font-medium">Recipient Native Language</label>
                  <select 
                    value={demoLang}
                    onChange={(e) => setDemoLang(e.target.value)}
                    className="bg-[#07111F] border border-[#283B55] text-[#D4AF37] text-xs rounded-lg px-2.5 py-1 focus:outline-none focus:border-[#D4AF37]"
                  >
                    {SUPPORTED_LANGUAGES.map(l => (
                      <option key={l.code} value={l.code}>{l.flag} {l.name}</option>
                    ))}
                  </select>
                </div>
                <div className="w-full bg-[#07111F] border border-[#283B55] rounded-2xl p-4 text-[#F5F1E8] text-sm min-h-[108px] flex items-center justify-center text-center">
                  {isTranslating ? <span className="animate-pulse text-[#D4AF37]">Translating...</span> : demoOutput}
                </div>
              </div>

            </div>

            <div className="mt-6 flex justify-end">
              <button 
                onClick={handleTranslateDemo}
                disabled={isTranslating}
                className="flex items-center gap-2 bg-[#D4AF37] hover:bg-[#E8C76A] text-[#07111F] font-bold text-xs px-5 py-2.5 rounded-xl transition-all"
              >
                <Languages className="w-4 h-4" />
                <span>Translate</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-6 border-t border-[#283B55] text-center text-xs text-[#B7C1D1]/60">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <img src="/logo.png" alt="Voxa" className="h-10 w-auto object-contain filter drop-shadow-[0_0_10px_rgba(212,175,55,0.5)] brightness-125" />
          <p>© 2026 Voxa Platform. All rights reserved.</p>
        </div>
      </footer>

    </div>
  );
}
