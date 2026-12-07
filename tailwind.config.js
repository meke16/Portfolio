// tailwind.config.js

// Theme-aware color backed by an "R G B" CSS variable from src/App.css,
// so opacity modifiers (bg-accent/10) keep working.
const token = (name) => `rgb(var(${name}) / <alpha-value>)`;

// Neutral shadow that softens automatically in light mode (--shadow-k).
const shade = (alpha) => `rgb(var(--c-shadow) / calc(${alpha} * var(--shadow-k)))`;

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      colors: {
        canvas: token('--c-canvas'),
        surface: {
          DEFAULT: token('--c-surface'),
          2: token('--c-surface-2'),
          3: token('--c-surface-3'),
        },
        fg: {
          DEFAULT: token('--c-fg'),
          soft: token('--c-fg-soft'),
          muted: token('--c-fg-muted'),
          subtle: token('--c-fg-subtle'),
          faint: token('--c-fg-faint'),
        },
        accent: {
          DEFAULT: token('--c-accent'),
          hover: token('--c-accent-hover'),
          soft: token('--c-accent-soft'),
        },
        'on-accent': token('--c-on-accent'),
        // Hairline at the theme's default strength (no opacity modifier).
        line: 'rgb(var(--c-line) / var(--line-alpha))',
        // Stays dark in both themes: modal backdrops, overlays on images.
        scrim: token('--c-scrim'),
      },
      borderRadius: {
        card: 'var(--radius-card)',
        control: 'var(--radius-control)',
      },
      // Extra steps used by section glows (bg-accent/6, /8) and the nav indicator (/12).
      opacity: {
        6: '0.06',
        8: '0.08',
        12: '0.12',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'noise': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E\")",
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out forwards',
        'fade-in-up': 'fadeInUp 0.6s ease-out forwards',
        'slide-in-left': 'slideInLeft 0.5s ease-out forwards',
        'slide-in-right': 'slideInRight 0.5s ease-out forwards',
        'scale-in': 'scaleIn 0.4s ease-out forwards',
        'glow-pulse': 'glowPulse 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInLeft: {
          '0%': { opacity: '0', transform: 'translateX(-20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        glowPulse: {
          '0%, 100%': { boxShadow: '0 0 20px rgb(var(--c-accent) / 0.3)' },
          '50%': { boxShadow: '0 0 40px rgb(var(--c-accent) / 0.5)' },
        },
      },
      boxShadow: {
        'glass': `0 8px 32px ${shade(0.3)}`,
        'glow': '0 0 30px rgb(var(--c-accent) / 0.3)',
        'glow-lg': '0 0 60px rgb(var(--c-accent) / 0.4)',
        'premium-sm': `0 1px 3px ${shade(0.5)}, 0 1px 2px ${shade(0.3)}`,
        'premium': `0 4px 12px ${shade(0.4)}, 0 2px 4px ${shade(0.2)}`,
        'premium-lg': `0 10px 40px ${shade(0.5)}, 0 4px 12px ${shade(0.2)}`,
        'premium-accent': '0 4px 20px rgb(var(--c-accent) / 0.25)',
        // Neo-brutalist hard shadows (color follows the theme)
        'offset-sm': '3px 3px 0 rgb(var(--c-offset))',
        'offset': '5px 5px 0 rgb(var(--c-offset))',
        'offset-btn': '4px 4px 0 rgb(var(--c-offset-btn))',
      },
      backdropBlur: {
        xs: '2px',
      },
      screens: {
        'xs': '480px',
      },
    },
  },
  plugins: [],
}
