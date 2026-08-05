export const SUPPORTED_LANGUAGES = [
  { code: "en", name: "English", native: "English", flag: "🇺🇸" },
  { code: "hi", name: "Hindi", native: "हिन्दी", flag: "🇮🇳" },
  { code: "es", name: "Spanish", native: "Español", flag: "🇪🇸" },
  { code: "fr", name: "French", native: "Français", flag: "🇫🇷" },
  { code: "de", name: "German", native: "Deutsch", flag: "🇩🇪" },
  { code: "ja", name: "Japanese", native: "日本語", flag: "🇯🇵" },
  { code: "zh", name: "Chinese", native: "中文", flag: "🇨🇳" },
  { code: "ru", name: "Russian", native: "Русский", flag: "🇷🇺" },
  { code: "ar", name: "Arabic", native: "العربية", flag: "🇸🇦" },
  { code: "pt", name: "Portuguese", native: "Português", flag: "🇵🇹" },
  { code: "it", name: "Italian", native: "Italiano", flag: "🇮🇹" },
  { code: "ko", name: "Korean", native: "한국어", flag: "🇰🇷" },
  { code: "nl", name: "Dutch", native: "Nederlands", flag: "🇳🇱" },
  { code: "tr", name: "Turkish", native: "Türkçe", flag: "🇹🇷" },
  { code: "vi", name: "Vietnamese", native: "Tiếng Việt", flag: "🇻🇳" }
];

export const MOCK_CHANNELS = [
  { id: "global-lounge", name: "global-lounge", icon: "Globe", description: "Public multilingual lounge for global team members", unread: 2 },
  { id: "tech-talk", name: "tech-architecture", icon: "Code", description: "Deep tech, AI models, engineering & design discussion", unread: 0 },
  { id: "language-exchange", name: "polyglot-hub", icon: "Languages", description: "Practice new languages with native speakers", unread: 5 }
];

export const MOCK_USERS = [
  { id: "user-1", username: "Vaishali Negi", avatar: "👩‍💻", lang: "hi", status: "online", customStatus: "Building Voxa Platform" },
  { id: "user-2", username: "Alex Chen", avatar: "👨‍💻", lang: "zh", status: "online", customStatus: "Exploring LLMs" },
  { id: "user-3", username: "Elena Rostova", avatar: "👩‍🔬", lang: "ru", status: "away", customStatus: "Deep Learning Research" },
  { id: "user-4", username: "Mateo Garcia", avatar: "🎨", lang: "es", status: "offline", customStatus: "Designing UI Systems" },
  { id: "user-5", username: "Voxa AI Assistant", avatar: "🤖", lang: "en", status: "online", customStatus: "24/7 Translation Bot" }
];

export const MOCK_MESSAGES = [
  {
    id: "msg-1",
    senderId: "user-5",
    senderName: "Voxa AI Assistant",
    avatar: "🤖",
    text: "Welcome to Voxa! Type a message in any language, and it will automatically be translated for every participant.",
    sourceLang: "en",
    translations: {
      hi: "वॉक्स में आपका स्वागत है! किसी भी भाषा में संदेश टाइप करें, और यह स्वचालित रूप से अनुवादित हो जाएगा।",
      es: "¡Bienvenido a Voxa! Escribe un mensaje en cualquier idioma y se traducirá automáticamente para todos.",
      fr: "Bienvenue sur Voxa! Tapez un message dans n'importe quelle langue, et il sera traduit automatiquement."
    },
    timestamp: "10:30 AM",
    reactions: { "❤️": ["Vaishali Negi", "Alex Chen"], "🚀": ["Elena Rostova"] }
  },
  {
    id: "msg-2",
    senderId: "user-2",
    senderName: "Alex Chen",
    avatar: "👨‍💻",
    text: "很高兴来到这里！大家准备好用各自的母语交流了吗？",
    sourceLang: "zh",
    translations: {
      en: "So glad to be here! Is everyone ready to communicate in their native languages?",
      hi: "यहाँ आकर बहुत खुशी हुई! क्या हर कोई अपनी मातृभाषा में संवाद करने के लिए तैयार है?",
      es: "¡Muy feliz de estar aquí! ¿Están todos listos para comunicarse en sus idiomas nativos?"
    },
    timestamp: "10:32 AM",
    reactions: { "🔥": ["Vaishali Negi"] }
  },
  {
    id: "msg-3",
    senderId: "user-1",
    senderName: "Vaishali Negi",
    avatar: "👩‍💻",
    text: "हाँ, यह प्लेटफॉर्म वाकई अद्भुत है। रीयल-टाइम अनुवाद बहुत तेज़ है!",
    sourceLang: "hi",
    translations: {
      en: "Yes, this platform is truly amazing. Real-time translation is super fast!",
      zh: "是的，这个平台真的很棒。实时翻译超级快！",
      es: "Sí, esta plataforma es verdaderamente increíble. ¡La traducción en tiempo real es superrápida!"
    },
    timestamp: "10:35 AM",
    reactions: { "👍": ["Alex Chen", "Voxa AI Assistant"] }
  }
];
