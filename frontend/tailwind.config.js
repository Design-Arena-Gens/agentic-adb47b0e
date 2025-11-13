/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx}'
  ],
  theme: {
    extend: {
      colors: {
        'ayu-sand': '#F3EAD9',
        'ayu-cream': '#FBF7EF',
        'ayu-leaf': '#6B8A5E',
        'ayu-earth': '#8B6B4A',
        'ayu-ink': '#2E2A24',
        'ayu-accent': '#C6A15B'
      },
      boxShadow: {
        'soft': '0 8px 20px rgba(0,0,0,0.08)'
      },
      fontFamily: {
        sans: ['ui-sans-serif', 'system-ui', 'Segoe UI', 'Roboto', 'Helvetica', 'Arial', 'Noto Sans', 'Apple Color Emoji', 'Segoe UI Emoji']
      }
    }
  },
  plugins: []
}
