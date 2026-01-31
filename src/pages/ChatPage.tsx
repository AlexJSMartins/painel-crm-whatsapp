// src/pages/ChatPage.tsx
import { useState, useEffect, useRef, useMemo } from 'react';
import { ContactList } from '../components/ContactList';
import { ChatArea } from '../components/ChatArea';
import { ContactInfoPanel } from '../components/ContactInfoPanel';
import type { AppContact, Message } from '../types'; 
import { socket } from '../socket';
import { Filter, Inbox } from 'lucide-react'; // Ícones novos

// Ajuste para produção se necessário
const API_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3000';

// Interface auxiliar para o Filtro
interface TenantOption {
  id: string;
  name: string;
  whatsappSession?: {
    phoneNumberId: string;
    name?: string;
  }
}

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
  
  // --- NOVOS ESTADOS PARA FILTRO ---
  const [tenantStatus, setTenantStatus] = useState<'ACTIVE' | 'TRIAL' | 'OVERDUE' | 'CANCELED' | 'BANNED'>('ACTIVE');
  const [tenants, setTenants] = useState<TenantOption[]>([]); // Lista de bots para o filtro
  const [filterTenantId, setFilterTenantId] = useState<string>('ALL'); // O filtro selecionado

  // --- FUNÇÃO HELPER PARA HEADERS (DRY) ---
  const getAuthHeaders = () => {
    const token = localStorage.getItem('crm_token');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  // 1. BUSCAR STATUS + LISTA DE TENANTS (BOTS)
  const fetchTenantData = async () => {
    try {
      // Busca status do plano
      const statusRes = await fetch(`${API_URL}/bot-actions/payment-status`, { 
        method: 'GET',
        headers: getAuthHeaders() 
      });
      if (statusRes.ok) {
        const data = await statusRes.json();
        setTenantStatus(data.status);
      }

      // Busca lista de Tenants (Bots) para o filtro
      // Se você tiver múltiplos tenants, essa rota deve retornar um array
      const tenantsRes = await fetch(`${API_URL}/tenant`, { // Ajuste se sua rota for diferente
        headers: getAuthHeaders() 
      });
      
      if (tenantsRes.ok) {
        const data = await tenantsRes.json();
        // Garante que seja array
        const list = Array.isArray(data) ? data : [data];
        setTenants(list);
      }
    } catch (error) {
      console.error('Erro ao buscar dados do tenant', error);
    }
  };

  // 2. FETCH CONTACTS
  const fetchInitialContacts = async () => {
    try {
      const response = await fetch(`${API_URL}/contact`, {
        method: 'GET',
        headers: getAuthHeaders()
      });

      if (response.status === 401) {
         console.error("Não autorizado. Token inválido.");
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
            tenantId: contact.tenantId, // IMPORTANTE: O backend deve retornar isso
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

  const fetchContactHistory = async (contactId: string) => {
    try {
      const response = await fetch(`${API_URL}/contact/${contactId}`, {
        method: 'GET',
        headers: getAuthHeaders()
      });

      if (!response.ok) throw new Error('Falha ao buscar infos do contato');

      const data = await response.json();
      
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
    fetchTenantData(); // Busca dados do filtro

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

  const handleContactSelect = async (contactId: string) => {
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

    try {
        await fetch(`${API_URL}/bot-actions/${contactId}/read`, { 
            method: "POST",
            headers: getAuthHeaders()
        });
    } catch (e) {
        console.error("Erro ao marcar como lido", e);
    }
  };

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

  // 3. LÓGICA DE FILTRAGEM (MEMOIZADA)
  const filteredConversations = useMemo(() => {
    if (filterTenantId === 'ALL') {
      return conversations;
    }
    return conversations.filter(c => c.tenantId === filterTenantId);
  }, [conversations, filterTenantId]);

  const selectedConversation = conversations.find(c => c.id === selectedConvId);

  if (loading) {
    return (
      <div className="flex h-full w-full justify-center items-center bg-page text-text-secondary">
        Carregando conversas...
      </div>
    );
  }

  return (
    <div className="flex h-full w-full overflow-hidden bg-page font-sans relative">

      {/* Sidebar Esquerda (Lista) */}
      <div className={`${selectedConvId ? 'hidden md:flex' : 'flex w-full'} flex-col h-full border-r border-border bg-surface md:w-80 lg:w-96 transition-colors duration-200`}>
        
        {/* --- NOVO: HEADER DO FILTRO --- */}
        <div className="p-3 border-b border-border bg-page/30">
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary w-4 h-4" />
            <select 
              value={filterTenantId}
              onChange={(e) => setFilterTenantId(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-input border border-border rounded-lg text-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-saas-blue appearance-none cursor-pointer"
            >
              <option value="ALL">Todas as Conversas</option>
              {tenants.map(tenant => (
                <option key={tenant.id} value={tenant.id}>
                  {tenant.name} {tenant.whatsappSession?.phoneNumberId ? `(${tenant.whatsappSession.phoneNumberId})` : ''}
                </option>
              ))}
            </select>
          </div>
        </div>
        {/* ----------------------------- */}

        {/* LISTA DE CONTATOS (Passamos a lista filtrada) */}
        <ContactList
          contacts={filteredConversations} // <--- Aqui usamos a lista filtrada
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
            tenantStatus={tenantStatus}
          />
        ) : (
          <div className="hidden md:flex flex-1 flex-col items-center justify-center bg-page text-text-secondary/50">
            <div className="w-24 h-24 bg-surface rounded-full flex items-center justify-center mb-4 shadow-sm">
                <Inbox size={48} strokeWidth={1} />
            </div>
            <p className="text-lg font-medium text-text-secondary">
              Selecione uma conversa para começar
            </p>
            <p className="text-sm mt-1">
              {filteredConversations.length} conversas listadas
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