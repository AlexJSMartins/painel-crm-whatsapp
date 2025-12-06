import { io } from 'socket.io-client';

// URL fixa para evitar erros de import.meta no seu ambiente atual
// Quando for para produção, você pode mudar para a URL da Render
const URL = import.meta.env.VITE_BACKEND_API_URL;

// Cria a instância do Socket
export const socket = io(URL, {
  autoConnect: false, // Importante: Não conecta sozinho
  transports: ['websocket'],
  // A mágica: Função que roda toda vez que tenta conectar
  auth: (cb) => {
    const token = localStorage.getItem('crm_token');
    
    if (token) {
        console.log("🔌 [Socket] Tentando conectar com token:", token.substring(0, 10) + "...");
    } else {
        console.warn("🔌 [Socket] Tentando conectar SEM TOKEN (falha esperada)");
    }
    
    // Envia o token para o backend
    cb({ token });
  }
});

// Função auxiliar para forçar atualização do token (Login/Logout)
export const updateSocketToken = (newToken: string | null) => {
  console.log("🔄 [Socket] Atualizando token na memória...");
  
  // Atualiza a configuração de auth da instância
  socket.auth = { token: newToken };
  
  // Se estiver conectado, desconecta para forçar reconexão com novo token
  if (socket.connected) {
    console.log("🔌 [Socket] Reiniciando conexão com novo token...");
    socket.disconnect();
    socket.connect();
  }
};
