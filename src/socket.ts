// src/socket.ts
import { io } from 'socket.io-client';

// Backend URL (Vite)
const URL = import.meta.env.VITE_BACKEND_API_URL;

// Instância ÚNICA do socket para toda a aplicação
export const socket = io(URL, {
  autoConnect: false, // Conecta manualmente (controle total)
  transports: ['websocket'],
  auth: (cb) => {
    const token = localStorage.getItem('crm_token');

    if (token) {
      console.log(
        '🔌 [Socket] Tentando conectar com token:',
        token.substring(0, 10) + '...',
      );
    } else {
      console.warn('🔌 [Socket] Tentando conectar SEM TOKEN');
    }

    cb({ token });
  },
});

// 🔄 Atualiza token (login / logout / refresh)
export const updateSocketToken = (newToken: string | null) => {
  console.log('🔄 [Socket] Atualizando token do socket...');

  socket.auth = { token: newToken };

  if (socket.connected) {
    console.log('🔌 [Socket] Reconectando com novo token...');
    socket.disconnect();
    socket.connect();
  }
};
