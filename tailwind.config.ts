import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Menlo', 'monospace'],
      },
      colors: {
        brand: {
          50:  '#f0f4ff',
          100: '#dde6ff',
          200: '#c2d1fe',
          300: '#9db3fc',
          400: '#7590f8',
          500: '#4f6ef2',
          600: '#3b52e6',
          700: '#2f40cb',
          800: '#2a37a4',
          900: '#283481',
          950: '#1a214d',
        },
        slate: {
          750: '#2c3554',
        },
      },
      typography: {
        DEFAULT: {
          css: {
            maxWidth: 'none',
            color: '#1e293b',
            h1: { color: '#0f172a', fontWeight: '700' },
            h2: { color: '#0f172a', fontWeight: '600' },
            h3: { color: '#1e293b', fontWeight: '600' },
            table: { fontSize: '0.875rem' },
            'th, td': { padding: '0.5rem 0.75rem' },
          },
        },
      },
    },
  },
  plugins: [],
};

export default config;
