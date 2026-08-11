/** @type {import('tailwindcss').Config} */
// Colours resolve through CSS variables so the whole app can flip between the
// NegoLinks dark base and a light surface without changing a single class name.
const v = (name) => `rgb(var(${name}) / <alpha-value>)`

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        base: v('--c-base'),
        surface: v('--c-surface'),
        card: v('--c-card'),
        line: v('--c-line'),
        txt: {
          DEFAULT: v('--c-txt'),
          secondary: v('--c-txt-secondary'),
          muted: v('--c-txt-muted'),
        },
        gold: { light: '#F5D67A', DEFAULT: '#D4AF37', deep: '#A8860A' },
        accent: {
          light: v('--c-accent-light'),
          DEFAULT: v('--c-accent'),
          deep: v('--c-accent-deep'),
        },
        ok: '#22C55E', warn: '#F59E0B', danger: '#EF4444', info: '#3B82F6',
      },
      fontFamily: {
        display: ['Poppins', 'Inter', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        glass: 'var(--shadow-glass)',
        accent: '0 4px 20px rgb(var(--c-accent) / 0.25)',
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
