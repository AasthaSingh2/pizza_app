/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        tomato: '#e23d28',
        basil: '#1f7a4d',
        crust: '#f4b860',
        ink: '#172026',
      },
    },
  },
  plugins: [],
};
