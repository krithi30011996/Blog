/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['Georgia', 'Cambria', '"Times New Roman"', 'Times', 'serif'],
        sans: [
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
      },
      colors: {
        stone: {
          50: '#FAF9F6',
          100: '#F3F1EC',
          200: '#E6E2D8',
          300: '#D4CEC0',
          400: '#A69F91',
          500: '#787166',
          600: '#57524A',
          700: '#3D3933',
          800: '#272420',
          900: '#171513',
        },
      },
    },
  },
  plugins: [],
};
