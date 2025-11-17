import { io } from 'socket.io-client';

// Use a URL do seu backend Nest.js
const API_URL = import.meta.env.VITE_BACKEND_API_URL;

export const socket = io(API_URL);