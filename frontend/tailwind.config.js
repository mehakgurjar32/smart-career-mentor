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
        // Light Theme
        brand: {
          bg: '#F7F8FA',
          card: '#FFFFFF',
          primary: '#173A59',
          secondary: '#426B8C',
          teal: '#629A98',
          lightblue: '#EAF1F6',
          text: '#273746',
          textMuted: '#758392',
          border: '#E3E8ED',
        },
        // Dark Theme
        dark: {
          bg: '#151C24',
          card: '#202B36',
          text: '#EDF2F7',
          textMuted: '#A8B4C0',
          border: '#354250',
          accentBlue: '#759FBE',
          accentTeal: '#72A9A5',
        }
      },
      fontFamily: {
        sans: ['"DM Sans"', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        subtle: '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px 0 rgba(0, 0, 0, 0.03)',
        card: '0 2px 6px -1px rgba(23, 58, 89, 0.06), 0 2px 4px -2px rgba(23, 58, 89, 0.04)',
      }
    },
  },
  plugins: [],
}
