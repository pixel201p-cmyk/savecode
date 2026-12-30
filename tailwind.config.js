/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Dark surfaces
        ink: {
          950: '#0a0d14',
          900: '#0e1219',
          850: '#12161f',
          800: '#171c27',
          750: '#1c2230',
          700: '#232a3a',
          600: '#2e3750',
          500: '#3d4863',
        },
        // Primary brand
        brand: {
          50: '#e8f6ff',
          100: '#d0eaff',
          200: '#a5d5ff',
          300: '#70baff',
          400: '#3d9aff',
          500: '#1a7fff',
          600: '#0b62e6',
          700: '#0a4fb4',
          800: '#0d4189',
          900: '#0e3770',
        },
        accent: {
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
        },
        success: { 400: '#4ade80', 500: '#22c55e', 600: '#16a34a' },
        warning: { 400: '#fbbf24', 500: '#f59e0b', 600: '#d97706' },
        danger: { 400: '#f87171', 500: '#ef4444', 600: '#dc2626' },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      keyframes: {
        'fade-in': { from: { opacity: '0', transform: 'translateY(6px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        'scale-in': { from: { opacity: '0', transform: 'scale(.96)' }, to: { opacity: '1', transform: 'scale(1)' } },
        'slide-up': { from: { opacity: '0', transform: 'translateY(16px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
      },
      animation: {
        'fade-in': 'fade-in .25s ease-out both',
        'scale-in': 'scale-in .18s ease-out both',
        'slide-up': 'slide-up .3s cubic-bezier(.2,.8,.2,1) both',
      },
    },
  },
  plugins: [],
};
