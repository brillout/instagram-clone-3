/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        logo: ['"Grand Hotel"', 'cursive'],
      },
      colors: {
        ig: {
          blue: '#0095f6',
          blueHover: '#1877f2',
          border: '#dbdbdb',
          bg: '#fafafa',
          text: '#262626',
          muted: '#8e8e8e',
          red: '#ed4956',
        },
      },
      keyframes: {
        'like-pop': {
          '0%': { transform: 'scale(0)', opacity: '0' },
          '15%': { transform: 'scale(1.2)', opacity: '0.9' },
          '30%': { transform: 'scale(0.95)' },
          '45%,80%': { transform: 'scale(1)', opacity: '0.9' },
          '100%': { transform: 'scale(1.1)', opacity: '0' },
        },
        'modal-in': {
          '0%': { transform: 'scale(0.97)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      animation: {
        'like-pop': 'like-pop 1s ease-in-out forwards',
        'modal-in': 'modal-in 0.15s ease-out forwards',
      },
    },
  },
  plugins: [],
}
