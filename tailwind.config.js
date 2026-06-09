/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#f5945c',
          50:  '#fff4ed',
          100: '#ffe6d5',
          200: '#feccaa',
          300: '#fdac74',
          400: '#fb8a3c',
          500: '#f5945c',
          600: '#e8621a',
          700: '#c24d16',
          800: '#9a3e19',
          900: '#7c3518',
        },
        background: {
          DEFAULT: '#18171e',
          50:  '#2a2836',
          100: '#242232',
          200: '#1f1e2b',
          300: '#18171e',
          400: '#131219',
          500: '#0e0d14',
        },
        surface: {
          DEFAULT: '#222130',
          hover:   '#2a2838',
          border:  '#2e2d3d',
        },
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #f5945c 0%, #18171e 100%)',
        'gradient-card':    'linear-gradient(135deg, rgba(245,148,92,0.08) 0%, rgba(24,23,30,0) 100%)',
        'gradient-glow':    'radial-gradient(ellipse at top, rgba(245,148,92,0.15) 0%, transparent 70%)',
      },
      fontFamily: {
        sans:    ['"DM Sans"', 'system-ui', 'sans-serif'],
        display: ['"Syne"', 'system-ui', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: {
        DEFAULT: '0.75rem',
        sm: '0.5rem',
        lg: '1rem',
        xl: '1.5rem',
        '2xl': '2rem',
      },
      boxShadow: {
        'glow-sm': '0 0 15px rgba(245, 148, 92, 0.2)',
        'glow':    '0 0 30px rgba(245, 148, 92, 0.25)',
        'glow-lg': '0 0 60px rgba(245, 148, 92, 0.3)',
        'card':    '0 4px 24px rgba(0,0,0,0.4)',
        'card-hover': '0 8px 40px rgba(0,0,0,0.6)',
      },
      animation: {
        'pulse-slow':   'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in':      'fadeIn 0.4s ease-out',
        'slide-up':     'slideUp 0.4s ease-out',
        'typing-blink': 'blink 1s step-end infinite',
      },
      keyframes: {
        fadeIn:  { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp: { from: { opacity: '0', transform: 'translateY(12px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        blink:   { '0%, 100%': { opacity: '1' }, '50%': { opacity: '0' } },
      },
    },
  },
  plugins: [],
}
