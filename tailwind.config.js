/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        fantasy: {
          gold: "#FFD700",
          bronze: "#CD7F32",
          crimson: "#DC143C",
          sky: "#00BFFF",
          indigo: "#4B0082",
          emerald: "#50C878",
          dark: "#0a0a14",
          glass: "rgba(10, 10, 20, 0.75)",
        }
      },
      fontFamily: {
        sans: ["Outfit", "Inter", "sans-serif"],
      },
      boxShadow: {
        'glow-gold': '0 0 15px rgba(255, 215, 0, 0.5)',
        'glow-sky': '0 0 15px rgba(0, 191, 255, 0.5)',
        'glow-crimson': '0 0 15px rgba(220, 20, 60, 0.5)',
        'glow-indigo': '0 0 20px rgba(139, 92, 246, 0.4)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
      },
      animation: {
        'float': 'float 4s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 2s infinite',
        'spin-slow': 'spin 12s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.9', filter: 'brightness(1.2)' },
          '50%': { opacity: '0.6', filter: 'brightness(0.9)' },
        }
      }
    },
  },
  plugins: [],
}
