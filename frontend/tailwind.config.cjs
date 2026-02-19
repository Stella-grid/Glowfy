/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        glow: {
          50: '#F6FBFB',
          100: '#EAF6F5',
          200: '#CDEBE8',
          300: '#A9DDD8',
          400: '#76C6BF',
          500: '#4BAEA7',
          600: '#3A8E89',
          700: '#2E716D',
          800: '#265C59',
          900: '#214C4A'
        },
        sand: {
          50: '#FFFCF7',
          100: '#FFF5E6',
          200: '#FFE8C7',
          300: '#FFD59B',
          400: '#FFB85C',
          500: '#FF9B2F',
          600: '#F07D0B',
          700: '#C66107',
          800: '#9D4D0A',
          900: '#7E3F0B'
        }
      },
      boxShadow: {
        glow: '0 8px 30px rgba(75, 174, 167, 0.25)'
      },
      borderRadius: {
        xl2: '1.25rem'
      }
    }
  },
  plugins: []
}
