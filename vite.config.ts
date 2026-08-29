// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'



// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
  ],

  server: {
    // O true libera qualquer link gerado pelos seus túneis (Ngrok, Cloudflare, etc)
    allowedHosts: true, 
  }

})
