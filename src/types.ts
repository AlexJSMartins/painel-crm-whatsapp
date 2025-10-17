// src/types.ts

import type { Timestamp } from "firebase/firestore";

export interface Contact {
  id: number;
  name: string;
  time: string;
  online: boolean;
  lastMessage: string;
  unread: number;
}

export interface Message {
  role: 'user' | 'model'; // 'model' representa o bot/suporte
  text: string;
  timestamp: Date;
}

export interface MessagesData {
  [key: number]: Message[]; // Um objeto onde a chave é o ID do contato (número)
}

// Descreve um item dentro do array 'history'
export interface HistoryPart {
  type: 'text' | 'image' | 'document' | 'audio' | 'video';
  text: string;
  mediaUrl?: string;
}

export interface HistoryItem {
  parts: HistoryPart[];
  role: 'user' | 'model';
  timestamp: Timestamp;
}

// Descreve o objeto de uma conversa inteira
export interface Conversation {
  id: string;
  name: string;
  lastMessage: string;
  unread: number;
  lastContact: Timestamp;
  history: HistoryItem[];
  botStatus?: 'ACTIVE' | 'PAUSED';
}