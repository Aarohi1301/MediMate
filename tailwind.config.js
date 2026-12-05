/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Poppins', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        mint: {
          50: '#f0fdf6',
          100: '#dcfce9',
          200: '#bbf7d4',
          300: '#86efb5',
          400: '#4ade8c',
          500: '#22c970',
          600: '#16a85a',
          700: '#158549',
          800: '#166c3d',
          900: '#145934',
        },
        lav: {
          50: '#f6f5ff',
          100: '#edeafc',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b7cf6',
          600: '#7c5ef0',
          700: '#6b46e0',
        },
      },
      boxShadow: {
        soft: '0 4px 24px -6px rgba(13, 148, 136, 0.12)',
        card: '0 2px 12px -2px rgba(13, 148, 136, 0.10), 0 8px 32px -12px rgba(124, 94, 240, 0.10)',
        lift: '0 8px 40px -8px rgba(13, 148, 136, 0.20)',
      },
      animation: {
        'fade-up': 'fadeUp 0.5s ease-out both',
        'fade-in': 'fadeIn 0.4s ease-out both',
        'scale-in': 'scaleIn 0.35s ease-out both',
        blob: 'blob 12s ease-in-out infinite',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.92)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        blob: {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
          '33%': { transform: 'translate(20px, -30px) scale(1.08)' },
          '66%': { transform: 'translate(-15px, 15px) scale(0.95)' },
        },
      },
    },
  },
  plugins: [],
};
