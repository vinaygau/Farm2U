/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bgDark: '#031B0F',
        cardDark: '#0E2C1C',
        primaryGreen: '#22C55E',
        secondaryGreen: '#16A34A',
        accentOrange: '#FB923C',
        accentPink: '#EC4899',
        textDark: '#FFFFFF',
        textMuted: '#BFC8C2',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      backgroundImage: {
        'grid-pattern': "radial-gradient(circle, rgba(255,255,255,0.05) 1px, transparent 1px)",
      }
    },
  },
  plugins: [],
}
