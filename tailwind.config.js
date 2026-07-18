/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fdf8ed', 100: '#f9edcd', 200: '#f2d996', 300: '#eac05c',
          400: '#e3a834', 500: '#d98b1f', 600: '#c06a17', 700: '#9f4c16',
          800: '#823c18', 900: '#6b3217', 950: '#3d1809'
        },
        ink: {
          50: '#f6f7f8', 100: '#eaecee', 200: '#d5dade', 300: '#b3bcc4',
          400: '#8a97a3', 500: '#6c7a88', 600: '#566270', 700: '#47505c',
          800: '#3e454e', 900: '#22262d', 950: '#15181d'
        }
      },
      fontFamily: {
        display: ['"Archivo"', 'system-ui', 'sans-serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace']
      }
    }
  },
  plugins: []
}
