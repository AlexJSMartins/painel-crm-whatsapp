/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class', // Importante para o switch funcionar
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Mapeando as variáveis CSS para classes Tailwind
        'saas-primary': 'var(--saas-primary)',
        'saas-secondary': 'var(--saas-secondary)',
        
        page: 'var(--bg-page)',
        surface: 'var(--bg-surface)',
        header: 'var(--bg-header)',
        border: 'var(--border-color)',
        
        'text-primary': 'var(--text-primary)',
        'text-secondary': 'var(--text-secondary)',
        
        'bubble-mine': 'var(--bubble-mine)',
        'bubble-other': 'var(--bubble-other)',
        
        input: 'var(--input-bg)',
      },
      // Animações sutis
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        }
      }
    },
  },
  plugins: [
    require('tailwind-scrollbar'), // Se tiver instalado, senão remova
  ],
}