/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#173b68',
          dark: '#0f294a',
          light: '#23508a',
        },
        brand: {
          blue: '#397bd5',
          teal: '#22b8a7',
          coral: '#ff826f',
        },
        canvas: '#f4f7fb',
      },
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        display: ['"Manrope"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(23, 59, 104, 0.08)',
        elevated: '0 10px 30px -5px rgba(23, 59, 104, 0.14)',
      },
    },
  },
  plugins: [],
};
