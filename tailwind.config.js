/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    // Strictly override all default colors to only allow the 8 GDG palette colors and their tints
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      white: 'var(--color-white)',
      primary: {
        DEFAULT: 'var(--color-primary-blue)',
        hover: 'var(--color-primary-hover)',
        light: 'var(--color-primary-light)',
        tint: 'var(--color-primary-tint)',
      },
      'dark-blue': {
        DEFAULT: 'var(--color-dark-blue)',
        light: 'var(--color-dark-blue-light)',
      },
      red: {
        DEFAULT: 'var(--color-red)',
        light: 'var(--color-red-light)',
        tint: 'var(--color-red-tint)',
      },
      yellow: {
        DEFAULT: 'var(--color-yellow)',
        light: 'var(--color-yellow-light)',
        tint: 'var(--color-yellow-tint)',
      },
      green: {
        DEFAULT: 'var(--color-green)',
        light: 'var(--color-green-light)',
        tint: 'var(--color-green-tint)',
      },
      'light-blue': {
        DEFAULT: 'var(--color-light-blue)',
        10: 'var(--color-light-blue-10)',
        15: 'var(--color-light-blue-15)',
        20: 'var(--color-light-blue-20)',
        30: 'var(--color-light-blue-30)',
      },
      'dark-gray': {
        DEFAULT: 'var(--color-dark-gray)',
        8: 'var(--color-dark-gray-8)',
        12: 'var(--color-dark-gray-12)',
        20: 'var(--color-dark-gray-20)',
        40: 'var(--color-dark-gray-40)',
        55: 'var(--color-dark-gray-55)',
        60: 'var(--color-dark-gray-60)',
        75: 'var(--color-dark-gray-75)',
      },
    },
    extend: {
      fontFamily: {
        sans: ['Poppins', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['Fira Code', 'Roboto Mono', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        'soft': '0 4px 14px 0 var(--color-dark-gray-8)',
        'soft-md': '0 6px 20px 0 var(--color-dark-gray-12)',
        'soft-lg': '0 10px 30px 0 var(--color-dark-gray-12)',
      },
      borderColor: {
        DEFAULT: 'var(--color-dark-gray-12)',
      },
    },
  },
  plugins: [],
}
