/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        sand: '#FAF7F2',
        tealbrand: {
          50: '#F0FDFA',
          100: '#CCFBF1',
          200: '#99F6E4',
          300: '#5EEAD4',
          400: '#2DD4BF',
          500: '#14B8A6',
          600: '#0D9488',
          700: '#0F766E',
          800: '#115E59',
          900: '#134E4A'
        },
        coral: {
          50: '#FFF4F2',
          100: '#FFE4DF',
          200: '#FFC9BF',
          300: '#FFA495',
          400: '#FB8573',
          500: '#F97360',
          600: '#E55A47',
          700: '#C24331'
        }
      },
      fontFamily: {
        display: ['Fraunces', '"Noto Serif Devanagari"', '"Noto Serif Kannada"', 'Georgia', 'serif'],
        heading: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif']
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(15, 23, 42, 0.06), 0 1px 4px rgba(15, 23, 42, 0.04)',
        lift: '0 18px 40px -14px rgba(15, 118, 110, 0.24)',
        glow: '0 0 0 1px rgba(15, 118, 110, 0.14), 0 16px 36px -12px rgba(249, 115, 96, 0.22)'
      },
      keyframes: {
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' }
        },
        'float-delayed': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(7px)' }
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        }
      },
      animation: {
        'float-slow': 'float-slow 5.5s ease-in-out infinite',
        'float-delayed': 'float-delayed 6.5s ease-in-out infinite',
        'fade-up': 'fade-up 0.45s ease-out both'
      }
    }
  },
  plugins: []
};
