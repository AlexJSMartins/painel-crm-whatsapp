// Definição de papéis compatível com o Backend (MODEL em vez de BOT)
export type MessageRole = 'USER' | 'MODEL'; 

export interface Message {
  id?: string;
  role: MessageRole;
  type: 'text' | 'image' | 'audio' | 'video' | 'document';
  body: string;
  mediaUrl?: string | null;
  timestamp: string | Date;
  status?: string;
  wamid?: string;
}

export interface Conversation {
  tenantId: string;
  id: string;
  waId: string;
  name: string;
  // No React, opcionais são 'undefined'. O Backend manda 'null', então tratamos na conversão.
  profilePic?: string; 
  lastMessage?: string;
  lastMessageAt?: string | Date;
  unread?: number;
  botStatus?: 'ACTIVE' | 'PAUSED';
  tags?: string[];
  messages?: Message[];
  
  // Campo auxiliar para contagem vinda do Prisma
  _count?: {
    messages: number;
  };
}

// Para facilitar, AppContact é o mesmo que Conversation
export type AppContact = Conversation;