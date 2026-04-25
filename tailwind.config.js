/**
 * Tailwind theme tokens and content globs for the Vite + React app.
 * @type {import('tailwindcss').Config}
 */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Sora"', 'ui-sans-serif', 'system-ui'],
        body: ['"Manrope"', 'ui-sans-serif', 'system-ui'],
      },
      colors: {
        brand: {
          50: '#ecf7ff',
          100: '#d2eaff',
          200: '#a6d4ff',
          300: '#79bdff',
          400: '#4aa2ff',
          500: '#2d7ce6',
          600: '#1f5fba',
          700: '#184b91',
          800: '#12386c',
          900: '#0f2c56',
        },
        accent: '#10c7b2',
      },
      boxShadow: {
        soft: '0 10px 40px rgba(31, 95, 186, 0.12)',
      },
      backgroundImage: {
        'hero-grid':
          'radial-gradient(circle at 20% 20%, rgba(79, 185, 255, 0.25), transparent 28%), radial-gradient(circle at 80% 0%, rgba(16, 199, 178, 0.22), transparent 25%), radial-gradient(circle at 50% 80%, rgba(13, 55, 120, 0.24), transparent 30%)',
      },
    },
  },
  plugins: [],
};
