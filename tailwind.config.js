/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Mapeando TODAS as variáveis que usamos nos componentes
        'saas-primary': 'var(--saas-primary)',
        'saas-primary-hover': 'var(--saas-primary-hover)',
        'saas-secondary': 'var(--saas-secondary)',
        'saas-accent': 'var(--saas-accent)', // Nosso novo Laranja
        
        'page': 'var(--bg-page)',
        'surface': 'var(--bg-surface)',
        'header': 'var(--bg-header)',
        'border': 'var(--border-color)',
        
        'text-primary': 'var(--text-primary)',
        'text-secondary': 'var(--text-secondary)',
        'text-accent': 'var(--text-accent)', // Letras laranjas
        
        'bubble-mine': 'var(--bubble-mine)',
        'bubble-other': 'var(--bubble-other)',
        
        'input': 'var(--input-bg)',
        'saas-blue': 'var(--saas-primary)', // Garante que bg-saas-blue funcione

        // Variáveis específicas para o Menu
        'menu-text': 'var(--menu-text)',
        'menu-active': 'var(--menu-text-active)',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { transform: 'translateY(10px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } }
      }
    },
  },
  plugins: [],
}