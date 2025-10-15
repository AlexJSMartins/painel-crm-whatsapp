// src/mockData.ts
// src/mockData.ts
import type { Contact, MessagesData } from './types'; // Importe os tipos
 // Importe os tipos

export const mockContacts: Contact[] = [ // Aplique o tipo aqui
  { id: 1, name: 'João Silva', time: '10:30', online: true, lastMessage: 'Olá, preciso de ajuda com...', unread: 3 },
  { id: 2, name: 'Maria Oliveira', time: 'Ontem', online: false, lastMessage: 'O problema foi resolvido?', unread: 0 },
  // ... adicione mais contatos
];

export const mockMessages: MessagesData = { // E aqui
  1: [
    { role: 'model', text: 'Olá João! Em que posso ajudar?', timestamp: new Date() },
    { role: 'user', text: 'Preciso de ajuda com meu pedido #12345.', timestamp: new Date() },
  ],
  2: [
    { role: 'model', text: 'Olá Maria! Tudo certo?', timestamp: new Date() },
  ]
};