// frontend/src/services/api.ts
import axios from 'axios';

// Configura a URL base da API a partir da variável de ambiente
const apiURL = import.meta.env.VITE_BACKEND_API_URL || '/api';

// Cria uma instância do Axios com a URL base
const api = axios.create({
  baseURL: apiURL, 
});

// --- INTERCEPTOR DE REQUISIÇÃO (Envia o Token) ---
api.interceptors.request.use((config) => {
  // 1. Tenta pegar o token (verifique qual nome você usa no Login)
  // Geralmente é 'token' ou 'access_token'
  const token = localStorage.getItem('crm_token') || localStorage.getItem('access_token');

  // DEBUG: Isso vai aparecer no console. Se for null, o erro está aqui.
  //console.log('🔑 Tentando anexar token:', token ? 'Token Encontrado' : 'TOKEN NÃO ENCONTRADO');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
}, (error) => {
  return Promise.reject(error);
});

// --- INTERCEPTOR DE RESPOSTA (Trata o erro 401) ---
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Se o erro for 401 (Não autorizado), significa que o token expirou ou é inválido
    if (error.response && error.response.status === 401) {
      console.error('🚫 Erro 401: Token inválido ou expirado. Limpando sessão...');
      
      // APAGA AS CHAVES (As mesmas usadas no AuthContext)
      localStorage.removeItem('crm_token');
      localStorage.removeItem('crm_user');
      
      // Manda pro login (Como o token foi apagado de verdade, o PublicOnlyRoute vai deixar a tela de login abrir)
      window.location.href = '/login'; 
    }
    return Promise.reject(error);
  }
);

export default api;