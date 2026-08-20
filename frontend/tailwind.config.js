/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: '#0f172a',
          sidebar: '#18181b',
          card: '#ffffff',
          bg: '#f8fafc',
          activeGreen: '#22c55e',
          purple: '#8b5cf6',
          teal: '#14b8a6',
          navy: '#1e293b',
          green: '#10b981',
        },
      },
    },
  },
  plugins: [],
}
