/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"DM Sans"', 'sans-serif'],
        display: ['"Syne"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        ink: { DEFAULT:'#0f0f12', 50:'#f6f6f8', 100:'#eeeef2', 200:'#d5d5df', 300:'#adadbe', 400:'#7e7e97', 500:'#5e5e76', 600:'#4c4c62', 700:'#3d3d50', 800:'#2d2d3c', 900:'#1c1c26', 950:'#0f0f12' },
        violet: { DEFAULT:'#7c3aed', 50:'#f5f3ff', 100:'#ede9fe', 200:'#ddd6fe', 300:'#c4b5fd', 400:'#a78bfa', 500:'#8b5cf6', 600:'#7c3aed', 700:'#6d28d9', 800:'#5b21b6', 900:'#4c1d95' },
        emerald: { DEFAULT:'#10b981', 50:'#ecfdf5', 500:'#10b981', 600:'#059669' },
        amber: { DEFAULT:'#f59e0b', 50:'#fffbeb', 500:'#f59e0b', 600:'#d97706' },
        rose: { DEFAULT:'#f43f5e', 50:'#fff1f2', 500:'#f43f5e', 600:'#e11d48' },
        gold: { DEFAULT:'#f59e0b', 50:'#fffbeb', 100:'#fef3c7', 500:'#f59e0b' },
      },
      animation: {
        'fade-up': 'fadeUp 0.4s ease both',
        'fade-in': 'fadeIn 0.3s ease both',
        'slide-in': 'slideIn 0.35s ease both',
        'shimmer': 'shimmer 1.5s infinite',
      },
      keyframes: {
        fadeUp:  { '0%': { opacity:0, transform:'translateY(16px)' }, '100%': { opacity:1, transform:'translateY(0)' } },
        fadeIn:  { '0%': { opacity:0 }, '100%': { opacity:1 } },
        slideIn: { '0%': { opacity:0, transform:'translateX(-12px)' }, '100%': { opacity:1, transform:'translateX(0)' } },
        shimmer: { '0%': { backgroundPosition:'-200% 0' }, '100%': { backgroundPosition:'200% 0' } },
      },
    },
  },
  plugins: [],
};
