/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
        },
        shell: '#f5f3ff', // app background
        card: {
          income: '#ecfdf5',
          'income-ink': '#047857',
          expense: '#fff1f2',
          'expense-ink': '#be123c',
          net: '#f5f3ff',
          'net-ink': '#5b21b6',
          neutral: '#fffbeb',
          'neutral-ink': '#b45309',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.04), 0 8px 24px -8px rgba(15, 23, 42, 0.08)',
      },
      borderRadius: {
        xl2: '1rem',
      },
    },
  },
  plugins: [],
};
