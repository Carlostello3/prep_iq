/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: '#22c55e',
        surface: '#1e293b',
        ink: '#f8fafc',
        muted: '#94a3b8',
        protein: '#3b82f6',
        carbs: '#f59e0b',
        fat: '#ec4899',
        calories: '#22c55e'
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif']
      },
      boxShadow: {
        glow: '0 18px 45px rgba(34, 197, 94, 0.18)'
      },
      backgroundImage: {
        hero: 'radial-gradient(circle at top, rgba(34,197,94,0.22), transparent 35%), linear-gradient(180deg, #0f172a 0%, #020617 100%)'
      }
    }
  },
  plugins: []
};
