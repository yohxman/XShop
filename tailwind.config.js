/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './lib/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f6f1ff',
          100: '#ece2ff',
          200: '#d8c4ff',
          300: '#bb98fb',
          400: '#9a68f0',
          500: '#7a3fe0',
          600: '#6429c4',
          700: '#5120a1',
          800: '#3f1980',
          900: '#2a1054',
          950: '#1b0a38',
        },
        accent: {
          300: '#ffd08a',
          400: '#ffb547',
          500: '#f5a02a',
          600: '#e08a12',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'Noto Sans Bengali',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
      },
      boxShadow: {
        soft: '0 10px 30px -12px rgba(66, 24, 140, 0.25)',
        card: '0 4px 20px -6px rgba(66, 24, 140, 0.18)',
        glow: '0 10px 30px -8px rgba(245, 160, 42, 0.55)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pop: {
          '0%': { opacity: '0', transform: 'scale(0.6)' },
          '70%': { transform: 'scale(1.08)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        draw: {
          '0%': { strokeDashoffset: '60' },
          '100%': { strokeDashoffset: '0' },
        },
        floaty: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        shake: {
          '0%,100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-5px)' },
          '75%': { transform: 'translateX(5px)' },
        },
      },
      animation: {
        'fade-up': 'fade-up .45s ease-out both',
        pop: 'pop .5s cubic-bezier(.2,.9,.3,1.2) both',
        draw: 'draw .6s .25s ease-out both',
        floaty: 'floaty 4s ease-in-out infinite',
        shake: 'shake .35s ease-in-out',
      },
    },
  },
  plugins: [],
};
