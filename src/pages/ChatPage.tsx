// src/pages/ChatPage.tsx
import { useState, useEffect, useRef } from 'react';
import { ContactList } from '../components/ContactList';
import { ChatArea } from '../components/ChatArea';
import { ContactInfoPanel } from '../components/ContactInfoPanel';
import type { AppContact, Message } from '../types'; 
import { socket } from '../socket';

// Ajuste para produção se necessário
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
  const [tenantStatus, setTenantStatus] = useState<'ACTIVE' | 'TRIAL' | 'OVERDUE' | 'CANCELED' | 'BANNED'>('ACTIVE');

  // --- FUNÇÃO HELPER PARA HEADERS (DRY) ---
  const getAuthHeaders = () => {
    const token = localStorage.getItem('crm_token');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  // 2. BUSCAR STATUS REAL
  const fetchTenantStatus = async () => {
    try {
      const response = await fetch(`${API_URL}/bot-actions/payment-status`, { // Ajuste a rota conforme onde criou no passo 1
        method: 'GET',
        headers: getAuthHeaders()
      });
      if (response.ok) {
        const data = await response.json();
        setTenantStatus(data.status);
      }
    } catch (error) {
      console.error('Erro ao buscar status do plano', error);
    }
  };

  // -----------------------------------------------------------------------------------------
  // 1. FETCH CONTACTS (COM JWT)
  // -----------------------------------------------------------------------------------------
  const fetchInitialContacts = async () => {
    try {
      const response = await fetch(`${API_URL}/contact`, {
        method: 'GET',
        headers: getAuthHeaders()
      });

      if (response.status === 401) {
         console.error("Não autorizado. Token inválido.");
         // Opcional: window.location.href = '/login';
         return;
      }

      if (!response.ok) throw new Error('Falha ao buscar contatos');

      const contactsData = await response.json();

      setConversations(prevConvs => {
        const prevMap = new Map(prevConvs.map(c => [c.id, c]));

        return contactsData.map((contact: any) => {
          const existing = prevMap.get(contact.id);

          return {
            id: contact.id,
            waId: contact.waId,
            name: contact.name || contact.waId,
            lastMessage: formatLastMessagePreview(contact),

            is24hWindowOpen: contact.is24hWindowOpen,
            
            unread: contact._count?.messages || 0,
            _count: contact._count,

            lastMessageAt: contact.lastMessageAt ? new Date(contact.lastMessageAt) : new Date(),
            botStatus: contact.botStatus || 'ACTIVE',
            tags: contact.tags || [],
            profilePic: contact.profilePic || undefined, 

            messages: existing?.messages || [],
          };
        });
      });
      
      setLoading(false);
    } catch (error) {
      console.error('Erro ao carregar conversas:', error);
      setLoading(false);
    }
  };

  // -----------------------------------------------------------------------------------------
  // 2. FETCH HISTORY (COM JWT)
  // -----------------------------------------------------------------------------------------
  const fetchContactHistory = async (contactId: string) => {
    try {
      const response = await fetch(`${API_URL}/contact/${contactId}`, {
        method: 'GET',
        headers: getAuthHeaders()
      });

      if (!response.ok) throw new Error('Falha ao buscar infos do contato');

      const data = await response.json();
      
      // TRATAMENTO ROBUSTO DOS DADOS
      let rawMessages = [];

      if (data && data.messages && Array.isArray(data.messages)) {
          rawMessages = data.messages;
      } else if (data && data.Messages && Array.isArray(data.Messages)) {
          rawMessages = data.Messages;
      } else if (Array.isArray(data)) {
          rawMessages = data;
      }

      const messages: Message[] = rawMessages.map((msg: any) => ({
        ...msg,
        role: msg.role === 'BOT' ? 'MODEL' : msg.role,
        timestamp: msg.timestamp ? new Date(msg.timestamp) : new Date(),
      }));

      // Atualiza o estado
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
    fetchTenantStatus();

    socket.connect();

    socket.on('message.new', async (data: { contactId: string; message: any }) => {
      console.log('[Socket] Nova mensagem recebida!', data);
      
      const socketMsg = data.message;
      const newMessage: Message = { 
          ...socketMsg, 
          role: socketMsg.role === 'BOT' ? 'MODEL' : socketMsg.role,
          timestamp: new Date(socketMsg.timestamp) 
      };

      if (newMessage.role === 'USER') {
        audioRef.current.play().catch(_e => console.warn("Audio play failed"));
      }

      setConversations((prevConvs) => {
        const convIndex = prevConvs.findIndex(c => c.id === data.contactId);
        
        if (convIndex === -1) {
          fetchInitialContacts();
          return prevConvs;
        }

        const updatedConv = { ...prevConvs[convIndex] };

        if (updatedConv.messages) {
          updatedConv.messages = [...updatedConv.messages, newMessage];
        }

        updatedConv.lastMessage =
          newMessage.body.startsWith('[')
            ? newMessage.body
            : (newMessage.role === 'USER' ? 'Você: ' : '') + newMessage.body;

        updatedConv.lastMessageAt = newMessage.timestamp;

        const newConvs = [...prevConvs];
        newConvs.splice(convIndex, 1);
        newConvs.unshift(updatedConv);

        return newConvs;
      });

      await fetchInitialContacts();
    });

   

    socket.on('contact.update', (updatedContact: any) => { 
      setConversations((prevConvs) =>
        prevConvs.map((conv) =>
          conv.id === updatedContact.id
            
            ? { ...conv, ...updatedContact } 
            : conv,
        ),
      );

      
    });

    return () => {
      
      socket.off('message.new');
      socket.off('contact.update');
    };
  }, []);

  // -----------------------------------------------------------------------------------------
  // 3. HANDLE SELECT
  // -----------------------------------------------------------------------------------------
  const handleContactSelect = async (contactId: string) => {
    // 1. Atualização Otimista
    setConversations(prev => prev.map(c => 
        c.id === contactId 
            ? { ...c, unread: 0, _count: { messages: 0 } } 
            : c
    ));

    setSelectedConvId(contactId);
    setIsInfoPanelOpen(false);

    const currentContact = conversations.find(c => c.id === contactId);
    
    if (currentContact && (!currentContact.messages || currentContact.messages.length === 0)) {
      await fetchContactHistory(contactId);
    }

    // 2. Marca como lido no Backend
    try {
        await fetch(`${API_URL}/bot-actions/${contactId}/read`, { 
            method: "POST",
            headers: getAuthHeaders()
        });
    } catch (e) {
        console.error("Erro ao marcar como lido", e);
    }
  };

  // -----------------------------------------------------------------------------------------
  // 4. DELETE CONTACT
  // -----------------------------------------------------------------------------------------
  const handleDeleteContact = async (id: string) => {
    if (!window.confirm("Tem certeza que deseja excluir este contato?")) return;

    try {
      const response = await fetch(`${API_URL}/contact/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders()
      });

      if (!response.ok) {
        const data = await response.json();
        alert(data.message || "Erro ao excluir contato.");
        return;
      }

      setConversations(prev => prev.filter(c => c.id !== id));

      if (selectedConvId === id) {
        setSelectedConvId(null);
      }

    } catch (err) {
      alert("Erro ao excluir contato.");
    }
  };

  const selectedConversation = conversations.find(c => c.id === selectedConvId);

  if (loading) {
    // Atualizado com bg-page e text-text-secondary
    return (
      <div className="flex h-full w-full justify-center items-center bg-page text-text-secondary">
        Carregando conversas...
      </div>
    );
  }

  return (
    // Container Principal: bg-page (cor de fundo correta para light/dark)
    <div className="flex h-full w-full overflow-hidden bg-page font-sans relative">

      {/* Lista de Contatos (Sidebar Esquerda) */}
      <div className={`${selectedConvId ? 'hidden md:flex' : 'flex w-full'} flex-col h-full border-r border-border bg-surface md:w-80 lg:w-96 transition-colors duration-200`}>
        <ContactList
          contacts={conversations}
          selectedContactId={selectedConvId}
          onContactSelect={handleContactSelect}
          onDeleteContact={handleDeleteContact}
          onOpenDetails={(id) => {
              setSelectedConvId(id);
              setIsInfoPanelOpen(true);
          }}
        />
      </div>

      {/* Área de Chat (Centro) */}
      <div className={`${selectedConvId ? 'flex w-full' : 'hidden md:flex'} flex-col h-full flex-1 bg-page transition-colors duration-200`}>
        {selectedConversation ? (
          <ChatArea
            contact={selectedConversation}
            messages={selectedConversation.messages || []}
            onInfoClick={() => setIsInfoPanelOpen(!isInfoPanelOpen)}
            isInfoOpen={isInfoPanelOpen}
            onBack={() => setSelectedConvId(null)} 
            tenantStatus={tenantStatus}          />
        ) : (
          // Estado Vazio (Sem conversa selecionada)
          <div className="hidden md:flex flex-1 flex-col items-center justify-center bg-page">
            <p className="text-lg font-medium text-text-secondary">
              Selecione uma conversa para começar
            </p>
          </div>
        )}
      </div>

      {/* Painel de Informações (Direita) */}
      {isInfoPanelOpen && selectedConversation && (
        <ContactInfoPanel contact={selectedConversation} onClose={() => setIsInfoPanelOpen(false)} />
      )}

    </div>
  )
}

export default ChatPage;