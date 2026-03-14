/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        office: {
          bg: '#0f0f1a',
          wall: '#1a1f35',
          floor: '#232845',
          floorLight: '#2a3155',
        },
        tom: '#f59e0b',
        maya: '#f472b6',
        jordan: '#60a5fa',
        reception: '#0ea5e9',
        desk: '#94a3b8',
        energy: '#22c55e',
      },
      animation: {
        'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bob': 'bob 3s ease-in-out infinite',
        'fill-bar': 'fill-bar 0.5s ease-out',
        'slide-up': 'slide-up 0.3s ease-out',
        'employee-walk': 'employee-walk 1.2s ease-in-out',
      },
      keyframes: {
        bob: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-4px)' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(100%)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'employee-walk': {
          '0%': { transform: 'translateX(-80px)', opacity: '0' },
          '60%': { transform: 'translateX(4px)', opacity: '1' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
