// src/pages/ChatPage.tsx
import { useState, useEffect, useRef } from 'react';
import { ContactList } from '../components/ContactList';
import { ChatArea } from '../components/ChatArea';
import { ContactInfoPanel } from '../components/ContactInfoPanel';
import type { AppContact, Message } from '../types';
import { socket } from '../socket';

const API_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3000';

function formatLastMessagePreview(contact: any): string {
  if (!contact.lastUserMessage) {
    return 'Nenhuma mensagem';
  }
  return contact.lastUserMessage;
}

function ChatPage() {
  const [conversations, setConversations] = useState<AppContact[]>([]);
  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isInfoPanelOpen, setIsInfoPanelOpen] = useState(false);
  const audioRef = useRef(new Audio('/notification.mp3'));

  // Função para buscar os contatos iniciais
  const fetchInitialContacts = async () => {
    try {
      const response = await fetch(`${API_URL}/bot-actions/contacts`);
      if (!response.ok) throw new Error('Falha ao buscar contatos');
      
      const contactsData = await response.json();
      const formattedContacts: AppContact[] = contactsData.map((contact: any) => ({
        id: contact.id,
        waId: contact.waId,
        name: contact.name || contact.waId,
        lastMessage: formatLastMessagePreview(contact),
        unread: 0,
        lastMessageAt: contact.lastMessageAt ? new Date(contact.lastMessageAt) : new Date(),
        botStatus: contact.botStatus || 'ACTIVE',
        tags: contact.tags || [],
        profilePic: contact.profilePic,
        messages: [], // Inicializa com array vazio
      }));

      setConversations(formattedContacts);
      setLoading(false);
    } catch (error) {
      console.error('Erro ao carregar conversas:', error);
      setLoading(false);
    }
  };

  // Função para buscar o histórico de um contato específico
  const fetchContactHistory = async (contactId: string) => {
    try {
      const response = await fetch(`${API_URL}/bot-actions/${contactId}/info`);
      if (!response.ok) throw new Error('Falha ao buscar infos do contato');
      
      const contactWithMessages = await response.json();
      const messages = (contactWithMessages.messages || []).map((msg: any) => ({
        ...msg,
        timestamp: msg.timestamp ? new Date(msg.timestamp) : new Date(),
      }));

      setConversations(prevConvs => 
        prevConvs.map(conv => 
          conv.id === contactId 
            ? { ...conv, messages: messages } 
            : conv
        )
      );
    } catch (error) {
      console.error('Erro ao buscar histórico do contato:', error);
    }
  };

  useEffect(() => {
    fetchInitialContacts();

    socket.connect();

    socket.on('newMessage', (data: { contactId: string; message: Message }) => {
      console.log('[Socket] Nova mensagem recebida!', data);
      const newMessage = { ...data.message, timestamp: new Date(data.message.timestamp) };

      // Toca som se for mensagem do usuário
      if (newMessage.role === 'USER') {
        audioRef.current.play().catch(e => console.warn("Audio play failed"));
      }

      setConversations((prevConvs) => {
        // Encontra o índice da conversa atualizada
        const convIndex = prevConvs.findIndex(c => c.id === data.contactId);
        
        if (convIndex === -1) {
            // Se a conversa não existe (novo contato), idealmente deveríamos buscar do servidor
            // Mas por simplicidade, vamos ignorar ou você poderia chamar fetchInitialContacts()
            fetchInitialContacts(); 
            return prevConvs;
        }

        const updatedConv = { ...prevConvs[convIndex] };
        
        // Adiciona a mensagem se o histórico já foi carregado
        if (updatedConv.messages) {
            updatedConv.messages = [...updatedConv.messages, newMessage];
        }

        // Atualiza a prévia da mensagem e o timestamp
        updatedConv.lastMessage = newMessage.body.startsWith('[') ? newMessage.body : (newMessage.role === 'USER' ? 'Você: ' : '') + newMessage.body;
        updatedConv.lastMessageAt = newMessage.timestamp;
        
        // Move a conversa para o topo da lista
        const newConvs = [...prevConvs];
        newConvs.splice(convIndex, 1);
        newConvs.unshift(updatedConv);

        return newConvs;
      });
    });

    socket.on('contactUpdate', (updatedContact: AppContact) => {
      setConversations((prevConvs) =>
        prevConvs.map((conv) =>
          conv.id === updatedContact.id
            ? { ...conv, botStatus: updatedContact.botStatus, tags: updatedContact.tags || conv.tags }
            : conv,
        ),
      );
    });

    return () => {
      socket.disconnect();
      socket.off('newMessage');
      socket.off('contactUpdate');
    };
  }, []); 

  const handleContactSelect = async (contactId: string) => {
    setSelectedConvId(contactId);
    // No mobile, ao selecionar, vamos para a tela de chat, então o info panel fecha por padrão
    setIsInfoPanelOpen(false); 
    
    const currentContact = conversations.find(c => c.id === contactId);
    // Se ainda não tem mensagens carregadas, busca do servidor
    if (currentContact && (!currentContact.messages || currentContact.messages.length === 0)) { 
       await fetchContactHistory(contactId);
    }
  };

  const selectedConversation = conversations.find(c => c.id === selectedConvId);

  if (loading) {
    return <div className="flex h-full w-full justify-center items-center bg-gray-50 dark:bg-background-dark text-slate-500">Carregando conversas...</div>;
  }

  return (
    <div className="flex h-full w-full overflow-hidden bg-gray-50 dark:bg-background-light font-sans relative">
      
      {/* COLUNA 1: LISTA DE CONTATOS */}
      <div className={`
        flex-col h-full border-r border-gray-200 dark:border-white/10 bg-white dark:bg-background-dark transition-all duration-300 z-10
        ${selectedConvId ? 'hidden md:flex' : 'flex w-full'}
        md:w-80 lg:w-96 md:flex-shrink-0
      `}>
        <ContactList
          contacts={conversations}
          selectedContactId={selectedConvId}
          onContactSelect={handleContactSelect}
        />
      </div>
      
      {/* COLUNA 2: ÁREA DE CHAT */}
      <div className={`
         flex-col h-full bg-white dark:bg-background-dark relative transition-all duration-300
         ${selectedConvId ? 'flex w-full' : 'hidden md:flex'}
         flex-1 min-w-0 
      `}>
        {selectedConversation ? (
          <ChatArea
            contact={selectedConversation}
            messages={selectedConversation.messages || []}
            onInfoClick={() => setIsInfoPanelOpen(!isInfoPanelOpen)}
            onBack={() => setSelectedConvId(null)}
          />
        ) : (
          <div className="hidden md:flex flex-1 flex-col items-center justify-center text-gray-400 dark:text-slate-600 bg-slate-50 dark:bg-background-light h-full">
            <div className="p-4 bg-white dark:bg-white/5 rounded-full mb-4 shadow-sm">
               <span className="material-symbols-outlined text-4xl opacity-50">chat</span>
            </div>
            <p className="text-lg font-medium">Selecione uma conversa para começar</p>
          </div>
        )}
      </div>

      {/* COLUNA 3: PAINEL DE INFO */}
      {isInfoPanelOpen && selectedConversation && (
        <ContactInfoPanel 
          contact={selectedConversation} 
          onClose={() => setIsInfoPanelOpen(false)} 
        />
      )}
      
    </div>
  )
}

export default ChatPage;