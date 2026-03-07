// src/pages/ChatPage.tsx
import { useState, useEffect, useRef, useMemo } from 'react';
import { ContactList } from '../components/ContactList';
import { ChatArea } from '../components/ChatArea';
import { ContactInfoPanel } from '../components/ContactInfoPanel';
import type { AppContact, Message } from '../types';
import { socket } from '../socket';
import { Filter, Inbox } from 'lucide-react'; 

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

  const [loading, setLoading] = useState(true);
  const [isInfoPanelOpen, setIsInfoPanelOpen] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // --- ESTADOS PARA FILTRO ---
  const [tenantStatus, setTenantStatus] = useState<'ACTIVE' | 'TRIAL' | 'OVERDUE' | 'CANCELED' | 'BANNED' | 'INACTIVE'>('INACTIVE'); // Começa bloqueado!
  const [tenants, setTenants] = useState<TenantOption[]>([]); // Lista de bots para o filtro
  const [filterTenantId, setFilterTenantId] = useState<string>('ALL'); // O filtro selecionado

  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);

  // Estado para armazenar o ID da conversa selecionada, usado para controle de leitura e notificações
  const selectedConvIdRef = useRef<string | null>(null);

  useEffect(() => {
    selectedConvIdRef.current = selectedConvId;
  }, [selectedConvId]);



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
      const statusRes = await fetch(`${API_URL}/bot-actions/payment-status`, {
        method: 'GET',
        headers: getAuthHeaders()
      });

      if (statusRes.ok) {
        const data = await statusRes.json();
        // Se a API retornar sucesso, define o status real (ou INACTIVE se vier vazio)
        setTenantStatus(data.status || 'INACTIVE');
      } else {
        // Se a API der erro (401, 500, etc), bloqueia por segurança
        setTenantStatus('INACTIVE');
      }

      const tenantsRes = await fetch(`${API_URL}/tenant`, {
        headers: getAuthHeaders()
      });

      if (tenantsRes.ok) {
        const data = await tenantsRes.json();
        const list = Array.isArray(data) ? data : [data];
        setTenants(list);
      }
    } catch (error) {
      console.error('Erro ao buscar dados do tenant', error);
      // Se a internet cair ou der crash, bloqueia!
      setTenantStatus('INACTIVE');
    }
  };


  // 2. FETCH CONTACTS (COM ORDENAÇÃO FORÇADA)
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

        // 1. Mapeia os dados
        const formattedContacts = contactsData.map((contact: any) => {
          const existing = prevMap.get(contact.id);
          return {
            id: contact.id,
            waId: contact.waId,
            name: contact.name || contact.waId,
            lastMessage: formatLastMessagePreview(contact),
            is24hWindowOpen: contact.is24hWindowOpen,
            unread: contact._count?.messages || 0,
            _count: contact._count,
            // Garante que seja um objeto Date válido
            lastMessageAt: contact.lastMessageAt ? new Date(contact.lastMessageAt) : new Date(0),
            botStatus: contact.botStatus || 'ACTIVE',
            tags: contact.tags || [],
            profilePic: contact.profilePic || undefined,
            tenantId: contact.tenantId,
            messages: existing?.messages || [],
          };
        });

        // 2. ORDENAÇÃO FORÇADA (O mais recente fica no topo)
        // Isso resolve o problema visual caso o backend falhe na ordenação
        return formattedContacts.sort((a: any, b: any) => {
          return b.lastMessageAt.getTime() - a.lastMessageAt.getTime();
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

  const markAsRead = async (contactId: string) => {
    // 1. Atualiza localmente para sumir o badge verde na hora
    setConversations(prev => prev.map(c =>
      c.id === contactId
        ? { ...c, unread: 0, _count: { messages: 0 } }
        : c
    ));

    // 2. Avisa o Backend para marcar na Meta (WhatsApp) e no Banco
    try {
      await fetch(`${API_URL}/bot-actions/${contactId}/read`, {
        method: "POST",
        headers: getAuthHeaders()
      });
    } catch (e) {
      console.error("Erro ao marcar como lido", e);
    }
  };

  useEffect(() => {
    fetchInitialContacts();
    fetchTenantData();

    socket.connect();

    const handleNewMessage = (data: { contactId: string; message: any }) => {

      const newMessage = {
        ...data.message,
        timestamp: new Date(data.message.timestamp),
      };

      // Som apenas se for mensagem do usuário
      if (newMessage.role === "USER") {
        audioRef.current?.play().catch(() => { });
      }

      setConversations(prevConvs => {

        const conversationExists = prevConvs.some(
          conv => conv.id === data.contactId
        );

        // Se a conversa não existir ainda, recarrega
        if (!conversationExists) {
          fetchInitialContacts();
          return prevConvs;
        }

        const updated = prevConvs.map(conv => {

          if (conv.id !== data.contactId) return conv;

          const isActive = selectedConvIdRef.current === data.contactId;

          // Se o chat está aberto, marca como lido automaticamente no servidor
          if (isActive && data.message.role === "USER") {
            markAsRead(data.contactId);
          }

          const existingMessages = conv.messages || [];

          // Verifica se a mensagem já existe
          const messageAlreadyExists = existingMessages.some(
            m => m.id === newMessage.id
          );

          if (messageAlreadyExists) {
            return conv;
          }

          // adiciona nova mensagem
          const updatedMessages = [...existingMessages.filter(m => m.id && !m.id.toString().startsWith('temp-')), newMessage]

            // garante ordem correta
            .sort((a, b) =>
              new Date(a.timestamp).getTime() -
              new Date(b.timestamp).getTime()
            );

          return {
            ...conv,

            messages: updatedMessages,

            lastMessage:
              newMessage.body ||
              (newMessage.type === "audio" ? "Áudio" : "Mídia"),

            lastMessageAt: newMessage.timestamp,

            unread: isActive
              ? 0
              : (conv.unread || 0) + 1,

            _count: {
              messages: (conv._count?.messages || 0) + 1
            }
          };

        });

        // move conversa atualizada para o topo
        return updated.sort((a, b) =>
          new Date(b.lastMessageAt).getTime() -
          new Date(a.lastMessageAt).getTime()
        );

      });
    };

    const handleContactUpdate = (updatedContact: any) => {
      setConversations(prev =>
        prev.map(conv =>
          conv.id === updatedContact.id
            ? { ...conv, ...updatedContact }
            : conv
        )
      );
    };

    socket.on('message:new', handleNewMessage);
    socket.on('contact:update', handleContactUpdate);

    return () => {
      socket.off('message:new', handleNewMessage);
      socket.off('contact:update', handleContactUpdate);
      socket.disconnect();
    };

  }, []);

  useEffect(() => {
    // Inicializa o objeto de áudio
    audioRef.current = new Audio('/notification.mp3');

    // Pequeno truque: Carregar o áudio na primeira interação do usuário
    const unlockAudio = () => {
      if (audioRef.current) {
        audioRef.current.play().then(() => {
          audioRef.current?.pause();
          audioRef.current!.currentTime = 0;
        }).catch(() => { });
      }
      document.removeEventListener('click', unlockAudio);
    };
    document.addEventListener('click', unlockAudio);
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


  const handleSendMessage = async (
    contactId: string,
    payload: any,
    type: "text" | "media" | "template"
  ) => {
    const token = localStorage.getItem("crm_token");

    let tempUrl = "";
    let bodyText = "";
    let detectedType: any = type;

    // Lógica para definir o que aparece visualmente na hora
    if (type === "media") {
      // payload aqui é um FormData
      const file = payload.get("file") as File;
      if (file) {
        tempUrl = URL.createObjectURL(file); // Gera URL para visualização imediata
        bodyText = file.name;

        // --- DETECÇÃO DE TIPO OTIMISTA ---
        if (file.type.startsWith("image/")) detectedType = "image";
        else if (file.type.startsWith("audio/")) detectedType = "audio";
        else if (file.type.startsWith("video/")) detectedType = "video";
        else detectedType = "document";
      }
    } else if (type === "text") {
      bodyText = payload;
    } else {
      bodyText = `[Template: ${payload.templateName}]`;
    }

    const url = type === "media"
      ? `${API_URL}/bot-actions/${contactId}/media`
      : type === "template"
        ? `${API_URL}/bot-actions/${contactId}/template`
        : `${API_URL}/bot-actions/${contactId}/message`;

    // Criamos a mensagem otimista com os dados processados acima
    const optimisticMessage: Message = {
      id: `temp-${Date.now()}`,
      role: "MODEL",
      type: detectedType,
      body: bodyText, // Agora usamos a variável bodyText corretamente
      mediaUrl: tempUrl, // Aqui passamos a URL do Blob (blob:http://...)
      timestamp: new Date(),
    };

    setConversations(prev =>
      prev.map(conv =>
        conv.id === contactId
          ? {
            ...conv,
            messages: [...(conv.messages || []), optimisticMessage],
            lastMessage: bodyText,
            lastMessageAt: new Date(),
          }
          : conv
      )
    );

    try {
      const headers: Record<string, string> = {
        Authorization: `Bearer ${token}`,
      };

      if (type === "text") {
        headers["Content-Type"] = "application/json";
      }

      const response = await fetch(url, {
        method: "POST",
        headers,
        body: type === "text" ? JSON.stringify({ text: payload }) : payload,
      });

      if (!response.ok) throw new Error("Erro ao enviar");

      // Opcional: Se o backend retornar a mensagem com o ID real, 
      // você poderia atualizar a mensagem temporária aqui, mas o Socket já deve fazer isso.

      // Após responder, garantimos que as mensagens anteriores foram lidas
      markAsRead(contactId);

    } catch (err) {
      console.error("Erro ao enviar", err);
      // Opcional: remover a mensagem otimista em caso de erro
    }
  };
  return (
    <div className="flex h-full w-full overflow-hidden bg-page font-sans relative">

      {/* Sidebar Esquerda (Lista) */}
      <div className={`
          flex-col border-r border-border bg-surface md:w-80 lg:w-96 transition-all duration-200
          ${selectedConvId ? 'hidden md:flex mt-16 h-[calc(100%-4rem)]' : 'flex w-full'} 
          ${isInfoPanelOpen ? 'md:hidden' : ''} 
      `}>
        {/* --- HEADER DO FILTRO --- */}
        <div className="p-3 border-b border-border bg-page/30 sticky top-0 z-10">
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
            onSendMessage={(payload, type) =>
              handleSendMessage(selectedConversation.id, payload, type)
            }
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
      {/* Ele será renderizado ao lado do chat no desktop, ou por cima no mobile (controlado pelo CSS do próprio componente) */}
      {isInfoPanelOpen && selectedConversation && (
        <ContactInfoPanel contact={selectedConversation} onClose={() => setIsInfoPanelOpen(false)} />
      )}

    </div>
  )
}

export default ChatPage;