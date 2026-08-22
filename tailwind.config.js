/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        glass: "rgba(255, 255, 255, 0.1)",
        "glass-dark": "rgba(15, 23, 42, 0.65)",
      },
    },
  },
  plugins: [],
}