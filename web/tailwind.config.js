/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#f5f7ff',
          100: '#ebf0fe',
          200: '#ced9fd',
          300: '#adc0fc',
          400: '#8da8fa',
          500: '#6d8ff9',
          600: '#5672c7',
          700: '#415695',
          800: '#2b3964',
          900: '#161d32',
        }
      }
    },
  },
  plugins: [],
}

