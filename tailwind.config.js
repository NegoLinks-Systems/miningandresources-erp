/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Fixed NegoLinks brand constants (identical across the whole suite)
        base: '#080810',
        surface: '#0E0E1C',
        card: '#131325',
        line: '#1C1C34',
        txt: { DEFAULT: '#FFFFFF', secondary: '#A0A0B8', muted: '#5A5A78' },
        // NegoLinks gold — logo and brand wordmark only, never recolored
        gold: { light: '#F5D67A', DEFAULT: '#D4AF37', deep: '#A8860A' },
        // Mining ERP product identity — Mineral Amber
        accent: { light: '#D97706', DEFAULT: '#B45309', deep: '#92400E' },
        ok: '#22C55E', warn: '#F59E0B', danger: '#EF4444', info: '#3B82F6',
      },
      fontFamily: {
        display: ['Poppins', 'Inter', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        glass: '0 8px 40px rgba(0,0,0,0.5)',
        accent: '0 4px 20px rgba(180, 83, 9, 0.25)',
      },
      keyframes: {
        crystal: {
          '0%,100%': { transform: 'translateY(0) scale(1)', opacity: '0.55' },
          '50%': { transform: 'translateY(-6px) scale(1.04)', opacity: '0.9' },
        },
        emberdrift: {
          '0%': { transform: 'translateY(0) translateX(0)', opacity: '0' },
          '15%': { opacity: '0.8' },
          '100%': { transform: 'translateY(-140px) translateX(18px)', opacity: '0' },
        },
        progress: { '0%': { width: '4%' }, '100%': { width: '100%' } },
        fadeup: { '0%': { opacity: '0', transform: 'translateY(10px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
      },
      animation: {
        crystal: 'crystal 6s ease-in-out infinite',
        ember: 'emberdrift 6s linear infinite',
        progress: 'progress 2.1s ease-out forwards',
        fadeup: 'fadeup 0.5s ease-out both',
      },
    },
  },
  plugins: [],
}
