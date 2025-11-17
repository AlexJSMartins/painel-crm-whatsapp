// 1. Remova 'Timestamp', não é mais usado.

// 2. Esta é a nossa nova 'Mensagem' do Prisma
export interface Message {
  id: string;
  body: string; // 'text' foi renomeado para 'body'
  role: 'USER' | 'MODEL';
  status: string | null;
  type: string | null;
  mediaUrl: string | null;
  mimeType: string | null;
  timestamp: string | Date; // O Prisma envia datas como strings ISO
}

// 3. Este é o nosso novo 'Contato' (ou 'Conversa')
export interface AppContact {
  id: string;
  waId: string; // Adicionado para o painel de info
  name: string;
  lastUserMessage: string | null; // O backend envia este campo
  unread: number;
  lastMessageAt: Date; // Usaremos objetos Date
  botStatus: 'ACTIVE' | 'PAUSED';
  tags: string[];
  profilePic?: string | null;
  messages?: Message[]; // O histórico de mensagens (opcional)
  lastMessage: string;
}

// 4. Renomeie 'Conversation' para ser um "apelido" do nosso novo tipo
export type Conversation = AppContact;

// 5. As interfaces antigas (HistoryItem, HistoryPart) não são mais necessárias