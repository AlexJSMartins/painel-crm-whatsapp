import { useState, useEffect, useRef } from 'react';

// 1. 🔽🔽🔽 CORREÇÃO DE IMPORTAÇÃO 🔽🔽🔽
// Os caminhos precisam ser relativos ao arquivo App.tsx
import { ContactList } from './components/ContactList';
import { ChatArea } from './components/ChatArea';
import { ContactInfoPanel } from './components/ContactInfoPanel';

import type { AppContact, Message,} from './types';
import { socket } from './socket'; // 2. 🔽🔽🔽 CORREÇÃO DE IMPORTAÇÃO 🔽🔽🔽

// 3. Defina a URL da sua API Nest.js
const API_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3000';

/**
 * Função helper para formatar o preview da lista de contatos
 */
function formatLastMessagePreview(contact: any): string {
  if (!contact.lastUserMessage) {
    return 'Nenhuma mensagem';
  }
  return contact.lastUserMessage;
}

function App() {
  const [conversations, setConversations] = useState<AppContact[]>([]);
  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isInfoPanelOpen, setIsInfoPanelOpen] = useState(false);

  const audioRef = useRef(new Audio('/notification.mp3'));

  /**
   * EFEITO PRINCIPAL (USA SOCKETS)
   */
  useEffect(() => {
    // 3a. Busca a lista de contatos UMA VEZ ao carregar
    const fetchInitialContacts = async () => {
      try {
        const response = await fetch(`${API_URL}/bot-actions/contacts`);
        if (!response.ok) throw new Error('Falha ao buscar contatos');

        const contactsData = await response.json();
        const formattedContacts: AppContact[] = contactsData.map(
          (contact: any) => ({
            id: contact.id,
            waId: contact.waId,
            name: contact.name || contact.waId,
            lastMessage: formatLastMessagePreview(contact),
            unread: 0,
            lastMessageAt: contact.lastMessageAt
              ? new Date(contact.lastMessageAt)
              : new Date(),
            botStatus: contact.botStatus || 'ACTIVE',
            tags: contact.tags || [],
            profilePic: contact.profilePic,
          }),
        );

        setConversations(formattedContacts);

        if (formattedContacts.length > 0) {
          const firstContactId = formattedContacts[0].id;
          setSelectedConvId(firstContactId);
          // Busca as mensagens do primeiro contato
          await handleContactSelect(firstContactId, formattedContacts);
        }
        setLoading(false);
      } catch (error) {
        console.error('Erro ao carregar conversas:', error);
        setLoading(false);
      }
    };

    fetchInitialContacts();

    // 3b. Conecta ao WebSocket
    socket.connect();

    // 3c. Ouve por novas mensagens (a mágica do real-time)
    socket.on('newMessage', (data: { contactId: string; message: Message }) => {
      console.log('[Socket] Nova mensagem recebida!', data);

      // Converte a data da string para Date
      const newMessage = {
        ...data.message,
        // 4. 🔽🔽🔽 CORREÇÃO DO TIMESTAMP 🔽🔽🔽
        // O backend já envia o objeto de mensagem completo,
        // mas o socket.io pode re-serializá-lo como string.
        timestamp: new Date(data.message.timestamp),
      };

      // ...existing code...
      setConversations((prevConvs) =>
        prevConvs.map((conv) => {
          if (conv.id === data.contactId) {
            if (newMessage.role === 'USER') {
              audioRef.current.play().catch(() => console.warn('Audio play failed'));
            }

            const updatedMessages = conv.messages ? [...conv.messages, newMessage] : [newMessage];

            return {
              ...conv,
              messages: updatedMessages,
              // exemplo: se a mensagem começar com '[', tratamos como mídia; ajuste conforme sua lógica
              lastMessage: newMessage.body.startsWith('[') ? 'Mídia' : newMessage.body,
              // atualize outros campos se necessário (ex.: updatedAt, unreadCount...)
            };
          }
          return conv;
        })
      );
      // ...existing code...
    });

    // 3d. (Bônus) Ouve por atualizações de status (bot pausado/ativo)
    socket.on('contactUpdate', (updatedContact: AppContact) => {
      console.log('[Socket] Atualização de contato recebida!', updatedContact);
      setConversations((prevConvs) =>
        prevConvs.map((conv) =>
          conv.id === updatedContact.id
            ? { ...conv, botStatus: updatedContact.botStatus } // Atualiza o status
            : conv,
        ),
      );
    });

    // 3e. Limpa os listeners ao sair
    return () => {
      socket.disconnect();
      socket.off('newMessage');
      socket.off('contactUpdate');
    };
  }, []); // Roda apenas UMA VEZ

  /**
   * 9. NOVA FUNÇÃO: Busca o histórico de um contato QUANDO ELE É SELECIONADO
   */
  const handleContactSelect = async (
    contactId: string,
    convsList?: AppContact[],
  ) => {
    setSelectedConvId(contactId);
    setIsInfoPanelOpen(false);

    const convs = convsList || conversations;
    const currentContact = convs.find((c) => c.id === contactId);
    if (currentContact && currentContact.messages && convsList === undefined) {
      return; // Já carregou
    }

    try {
      // 10. Busca na nova rota de info
      const response = await fetch(`${API_URL}/bot-actions/${contactId}/info`);
      if (!response.ok) throw new Error('Falha ao buscar infos do contato');

      const contactWithMessages = await response.json();

      // 11. Converte as datas (strings JSON) para objetos Date
      const formattedContact = {
        ...contactWithMessages,
        lastMessageAt: contactWithMessages.lastMessageAt
          ? new Date(contactWithMessages.lastMessageAt)
          : new Date(),
        messages: (contactWithMessages.messages || []).map((msg: any) => ({
          ...msg,
          timestamp: msg.timestamp ? new Date(msg.timestamp) : new Date(),
        })),
      };

      // 12. Atualiza o estado com as mensagens
      setConversations((prevConvs) =>
        prevConvs.map((conv) =>
          conv.id === contactId ? { ...conv, ...formattedContact } : conv,
        ),
      );
    } catch (error) {
      console.error('Erro ao buscar histórico do contato:', error);
    }
  };

  const selectedConversation = conversations.find(
    (c) => c.id === selectedConvId,
  );

  if (loading) {
    return (
      <div className="flex h-screen w-screen justify-center items-center">
        Carregando...
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 font-sans">
      <ContactList
        contacts={conversations}
        selectedContactId={selectedConvId}
        onContactSelect={handleContactSelect} // 13. Usa a nova função de clique
      />

      {selectedConversation && (
        <ChatArea
          contact={selectedConversation}
          // 14. Passa as mensagens carregadas
          messages={selectedConversation.messages || []}
          onInfoClick={() => setIsInfoPanelOpen(true)}
        // 15. O 'onMessageSent' foi removido, pois o socket cuida disso
        />
      )}

      {isInfoPanelOpen && selectedConversation && (
        <ContactInfoPanel
          contact={selectedConversation}
          onClose={() => setIsInfoPanelOpen(false)}
        />
      )}
    </div>
  );
}

export default App;