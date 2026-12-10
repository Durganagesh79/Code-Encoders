/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          plum: '#17152D',
          violet: '#8B5CF6',
          coral: '#F97366',
          mint: '#36CFA3',
        },
        surface: {
          ivory: '#F4F0E8',
          card: '#FFFFFF',
          border: '#E8E3EE',
          darkBg: '#11101E',
          darkCard: '#1C1A2D',
        },
        ink: {
          main: '#211E31',
          muted: '#858095',
        },
        status: {
          confirmed: '#36CFA3',
          unclear: '#F5B84B',
          missing: '#F06B75',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        card: '16px',
        btn: '12px',
        input: '14px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(23, 21, 45, 0.04), 0 4px 14px -2px rgba(23, 21, 45, 0.05)',
        elevated: '0 12px 32px -8px rgba(23, 21, 45, 0.12), 0 4px 12px -4px rgba(23, 21, 45, 0.06)',
        'violet-glow': '0 0 0 3px rgba(139, 92, 246, 0.16), 0 8px 24px -6px rgba(139, 92, 246, 0.25)',
      },
    },
  },
  plugins: [],
};
