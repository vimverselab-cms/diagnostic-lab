/* Tailwind CDN tokens. Colours map to the CSS variables in assets/css/style.css (light in :root, dark in .dark). */
tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)', surface: 'var(--surface)', 'surface-2': 'var(--surface-2)', 'surface-3': 'var(--surface-3)',
        ink: 'var(--text)', soft: 'var(--text-soft)', muted: 'var(--muted)', line: 'var(--border)',
        primary: 'var(--primary)', sand: 'var(--sand)', coral: 'var(--coral)', 'coral-text': 'var(--coral-text)', night: 'var(--ink)'
      },
      fontFamily: {
        head: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        bn: ['"Hind Siliguri"', 'Inter', 'sans-serif']
      },
      borderRadius: { card: '16px' },
      boxShadow: { soft: 'var(--shadow)', lift: 'var(--shadow-lg)' }
    }
  }
};
