/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Manrope', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          navy: '#061426',
          surface: '#0a1a2f',
          surfaceElevated: '#0f243d',
          surfaceCard: '#132845',
          surfaceLight: '#183256',
          border: '#1f3d63',
          borderLight: '#2c5385',
          cobalt: '#2c6fdb',
          cobaltHover: '#3b82f6',
          teal: '#159a8a',
          tealHover: '#14b8a6',
          violet: '#7656b5',
          amber: '#c27a2c',
          slateText: '#94a3b8',
          lightText: '#e2e8f0',
          headingText: '#f8fafc',
          error: '#ef4444',
          success: '#10b981',
        },
      },
      boxShadow: {
        'card-3d': '0 20px 45px -15px rgba(0, 10, 25, 0.7), 0 0 0 1px rgba(255, 255, 255, 0.07), inset 0 1px 0 0 rgba(255, 255, 255, 0.12)',
        'card-inset': 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.4)',
        'glow-cobalt': '0 0 30px -5px rgba(44, 111, 219, 0.35)',
        'glow-teal': '0 0 25px -5px rgba(21, 154, 138, 0.3)',
        'glow-violet': '0 0 25px -5px rgba(118, 86, 181, 0.3)',
      },
    },
  },
  plugins: [],
}
