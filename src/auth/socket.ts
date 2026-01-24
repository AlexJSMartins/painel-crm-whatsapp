// src/auth/socket.ts
import { io } from 'socket.io-client';

// 1. Define a URL (fallback para localhost se não houver variável de ambiente)
// Nota: Em produção no Vite, use import.meta.env.VITE_BACKEND_API_URL
const URL = import.meta.env.VITE_BACKEND_API_URL;

// 2. Cria a instância do Socket
export const socket = io(URL, {
  autoConnect: false, // Importante: Não conecta automaticamente ao importar
  transports: ['websocket'], // Força websocket para evitar problemas de CORS/Polling
  auth: (cb) => {
    // 3. A mágica acontece aqui:
    // Sempre que o socket tentar conectar, ele busca o token atualizado no localStorage
    const token = localStorage.getItem('crm_token');
    cb({ token });
  }
});

// 4. Função auxiliar para forçar atualização (útil no Login/Logout)
export const updateSocketToken = (newToken: string | null) => {
  // Atualiza o objeto de auth da instância atual
  socket.auth = { token: newToken };
  
  // Se estiver conectado, desconecta para forçar reconexão com novo token na próxima tentativa
  if (socket.connected) {
    socket.disconnect();
  }
};