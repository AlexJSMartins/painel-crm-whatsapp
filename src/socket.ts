// frontend/src/socket.ts

import { io } from 'socket.io-client';

const API_URL = import.meta.env.VITE_BACKEND_API_URL;

const SOCKET_URL = API_URL
  ? API_URL.replace('/api', '')
  : window.location.origin;
  
export const socket = io(SOCKET_URL, {
  autoConnect: false,
  transports: ['websocket', 'polling'], // Polling ajuda se o websocket falhar na VPS
  path: '/socket.io',
  auth: (cb) => {
    const token = localStorage.getItem('crm_token');
    if (token) {
     // console.log('🔌 [Socket] Tentando conectar com token:', token.substring(0, 10) + '...');
    }
    cb({ token });
  },
});

export const updateSocketToken = (newToken: string | null) => {
  socket.auth = { token: newToken };
  if (socket.connected) {
    socket.disconnect();
    socket.connect();
  }
};