/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50:  '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        accent: {
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
        },
        surface: {
          light: '#ffffff',
          dark:  '#1e293b',
        },
        navy: {
          800: '#0f172a',
          900: '#020617',
        },
      },
      fontFamily: {
        inter: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '18px',
        '3xl': '24px',
        '4xl': '32px',
      },
      boxShadow: {
        'glass'     : '0 8px 32px 0 rgba(31, 38, 135, 0.10)',
        'glass-dark': '0 8px 32px 0 rgba(0, 0, 0, 0.4)',
        'glow'      : '0 0 20px rgba(37, 99, 235, 0.35)',
        'glow-accent': '0 0 20px rgba(56, 189, 248, 0.4)',
        'card'      : '0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.06)',
        'card-hover': '0 4px 6px rgba(0,0,0,0.06), 0 12px 24px rgba(0,0,0,0.10)',
        'elevated'  : '0 20px 60px rgba(0,0,0,0.15)',
      },
      animation: {
        'float'       : 'float 6s ease-in-out infinite',
        'float-slow'  : 'float 10s ease-in-out infinite',
        'pulse-glow'  : 'pulseGlow 2s ease-in-out infinite',
        'gradient'    : 'gradientShift 8s ease infinite',
        'spin-slow'   : 'spin 3s linear infinite',
        'count-up'    : 'countUp 0.8s ease-out',
        'slide-in'    : 'slideIn 0.5s ease-out',
        'fade-in-up'  : 'fadeInUp 0.6s ease-out',
        'heartbeat'   : 'heartbeat 1.2s ease-in-out infinite',
        'shimmer'     : 'shimmer 1.5s infinite',
        'blob'        : 'blob 12s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%'     : { transform: 'translateY(-14px)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(37,99,235,0.3)' },
          '50%'     : { boxShadow: '0 0 40px rgba(37,99,235,0.7)' },
        },
        gradientShift: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%'     : { backgroundPosition: '100% 50%' },
        },
        slideIn: {
          from: { transform: 'translateX(-20px)', opacity: 0 },
          to  : { transform: 'translateX(0)',     opacity: 1 },
        },
        fadeInUp: {
          from: { transform: 'translateY(24px)', opacity: 0 },
          to  : { transform: 'translateY(0)',    opacity: 1 },
        },
        heartbeat: {
          '0%, 100%': { transform: 'scale(1)' },
          '14%'     : { transform: 'scale(1.08)' },
          '28%'     : { transform: 'scale(1)' },
          '42%'     : { transform: 'scale(1.05)' },
          '56%'     : { transform: 'scale(1)' },
        },
        shimmer: {
          '0%'  : { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition:  '200% 0' },
        },
        blob: {
          '0%, 100%': { transform: 'translate(0px,0px) scale(1)' },
          '33%'     : { transform: 'translate(30px,-20px) scale(1.08)' },
          '66%'     : { transform: 'translate(-20px,20px) scale(0.95)' },
        },
      },
      backgroundSize: {
        '300%': '300%',
      },
    },
  },
  plugins: [],
}
