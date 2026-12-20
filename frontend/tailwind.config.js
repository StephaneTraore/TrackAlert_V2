/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#171717',
        night: '#0A0A0A',
        mist: '#F5F5F5',
      },
      fontFamily: {
        landing: ['Onest', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
