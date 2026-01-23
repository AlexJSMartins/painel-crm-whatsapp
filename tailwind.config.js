/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Mapeando as variáveis CSS
        saas: {
          blue: 'var(--saas-primary)',
          orange: 'var(--saas-secondary)',
        },
        // Cores semânticas (mudam sozinhas light/dark)
        page: 'var(--bg-page)',
        surface: 'var(--bg-surface)',
        header: 'var(--bg-header)',

        // Cores do Chat
        bubble: {
          mine: 'var(--bubble-mine)',
          other: 'var(--bubble-other)',
        },

        // Inputs e Textos
        input: 'var(--input-bg)',
        border: 'var(--input-border)',
        'text-primary': 'var(--text-primary)',     
        'text-secondary': 'var(--text-secondary)',

        // O Accent (Verde Neon no Dark, Teal no Light)
        accent: 'var(--icon-active)',
      },
      fontFamily: {
        display: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
}

