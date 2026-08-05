/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        celestial: {
          bg: '#07111F',        // Deepest Midnight Navy (90% DOMINANT)
          surface: '#0D1B2A',   // Navy Surface
          card: '#14243B',      // Navy Card background
          border: '#283B55',    // Thin Navy Border
          gold: '#D4AF37',      // Primary Gold Accent
          goldSoft: '#E8C76A',  // Secondary Gold Accent
          goldGlow: 'rgba(212, 175, 55, 0.25)',
          textMain: '#F5F1E8',  // Primary Soft Cream Text
          textMuted: '#B7C1D1' // Secondary Slate Text
        }
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        brand: ['Outfit', 'sans-serif']
      },
      boxShadow: {
        'gold-glow': '0 0 20px rgba(212, 175, 55, 0.25)',
        'celestial-card': '0 10px 30px -5px rgba(3, 8, 16, 0.6)'
      }
    },
  },
  plugins: [],
}
