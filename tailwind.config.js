/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
 theme: {
  extend: {
    backgroundColor: {
      'white/90': 'rgba(255,255,255,0.9)',
      'gray-900/90': 'rgba(17,24,39,0.9)'
    }
  }
},
  darkMode: "class", // add this for dark mode toggle support
  plugins: [],
}
