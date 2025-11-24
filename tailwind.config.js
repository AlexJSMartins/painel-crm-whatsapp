  /** @type {import('tailwindcss').Config} */
  export default {
    content: ["./index.html",
      "./src/**/*.{js,ts,jsx,tsx}",],
    darkMode: "class",
    theme: {
      extend: {
        colors: {
          primary: "#13ecec",
          "background-light": "#f6f8f8",
          "background-dark": "#102222",
        },
        fontFamily: {
          display: ["Inter", "sans-serif"],
        },
      },
    },
    plugins: [],
  }

