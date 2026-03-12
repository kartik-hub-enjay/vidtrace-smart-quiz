/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        primary: '#1F4E79',
        secondary: '#2E75B6',
        accent: '#D6E4F0',
        'page-bg': '#F2F5F9',
        'text-main': '#1A1A2E',
        muted: '#595959',
        success: '#1E7145',
        error: '#C0392B',
        warning: '#BF6800',
        'neuro-bg': '#FFF9E6'
      },
      fontFamily: {
        sans: ['Inter', 'Arial', 'sans-serif'],
        code: ['Courier New', 'monospace']
      }
    }
  },
  plugins: []
};
