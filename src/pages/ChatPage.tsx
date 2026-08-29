// src/pages/ChatPage.tsx
import { useState, useEffect, useRef, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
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

  // Ref para controlar quais históricos de conversa já foram carregados.
  const loadedHistoriesRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    selectedConvIdRef.current = selectedConvId;
  }, [selectedConvId]);

  // Adiciona o escutador que verifica se veio da tela de Contatos
  const location = useLocation();

  
  useEffect(() => {
    const contactIdToOpen = location.state?.selectedContactId;
    
    // Só tenta abrir se tivermos um ID na URL E se a lista de conversas já carregou do banco
    if (contactIdToOpen && conversations.length > 0) {
      
      // Verifica se o contato realmente está na lista que acabou de carregar
      const contactExists = conversations.some(c => c.id === contactIdToOpen);
      
      if (contactExists) {
        handleContactSelect(contactIdToOpen);
        
        // Limpa a rota para que, se o usuário der F5 na página, ele não tente forçar a abertura de novo
        window.history.replaceState({}, document.title);
      }
    }
  // Ele fica de olho no tamanho do array de conversas. Assim que a API preenche ele, essa função roda!
  }, [conversations.length, location.state]);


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

      // CORREÇÃO AQUI: Mapeia os dados e aplica a ordenação cronológica
      const messages: Message[] = rawMessages
        .map((msg: any) => ({
          ...msg,
          role: msg.role === 'BOT' ? 'MODEL' : msg.role,
          timestamp: msg.timestamp ? new Date(msg.timestamp) : new Date(),
        }))
        .sort((a: Message, b: Message) => {
          // Garante que o TS nunca passe undefined para o Date
          const dateA = a.timestamp ? new Date(a.timestamp) : new Date(0);
          const dateB = b.timestamp ? new Date(b.timestamp) : new Date(0);
          return dateA.getTime() - dateB.getTime();
        }); // Garante ordem: antigo -> novo

      // Marca esse contato como "histórico carregado".
      loadedHistoriesRef.current.add(contactId);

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

      // 1. Normalização de Data: Protege contra timestamps em segundos (padrão Meta)
      let rawTimestamp = data.message.timestamp;
      if (typeof rawTimestamp === 'number' && rawTimestamp < 10000000000) {
        rawTimestamp = rawTimestamp * 1000;
      }

      // 2. Normalização de Role: Garante que envios do sistema/atendente fiquem na Direita
      let normalizedRole = data.message.role;
      if (normalizedRole === 'BOT' || normalizedRole === 'ADMIN' || normalizedRole === 'AGENT') {
        normalizedRole = 'MODEL'; // Força para a variável isMine funcionar no ChatArea
      } else if (!normalizedRole) {
        normalizedRole = 'USER';
      }

      const newMessage: Message = {
        ...data.message,
        role: normalizedRole,
        timestamp: rawTimestamp ? new Date(rawTimestamp) : new Date(),
      };

      // Som apenas se for mensagem do lead (usuário final)
      if (newMessage.role === "USER") {
        audioRef.current?.play().catch(() => { });
      }

      setConversations(prevConvs => {
        const conversationExists = prevConvs.some(conv => conv.id === data.contactId);

        // Se a conversa não existir ainda, recarrega
        if (!conversationExists) {
          fetchInitialContacts();
          return prevConvs;
        }

        const updated = prevConvs.map(conv => {
          if (conv.id !== data.contactId) return conv;

          const isActive = selectedConvIdRef.current === data.contactId;

          // Se o chat está aberto e é mensagem do lead, marca como lido
          if (isActive && newMessage.role === "USER") {
            markAsRead(data.contactId);
          }

          const existingMessages = conv.messages || [];

          // Verifica se a mensagem já existe (pelo ID real)
          const messageAlreadyExists = existingMessages.some(m => m.id === newMessage.id);
          if (messageAlreadyExists) return conv;

          
          // Só removemos a mensagem "temp-" se a nova mensagem for um "echo" dela mesma (mesmo texto, vindo do atendente).
          // Se for o Lead mandando mensagem, as suas "temp-" ficam intactas na tela!
          const filteredExistingMessages = existingMessages.filter(m => {
            if (m.id && m.id.toString().startsWith('temp-')) {
              if (newMessage.role === 'MODEL' && newMessage.body === m.body) {
                return false; // É a confirmação do envio, remove a temp para dar lugar à real
              }
              return true; // Mantém a mensagem temp do atendente
            }
            return true;
          });

          // Adiciona a nova mensagem e garante a ordem cronológica correta
          const updatedMessages = [...filteredExistingMessages, newMessage]
            .sort((a: Message, b: Message) => {
              const dateA = a.timestamp ? new Date(a.timestamp) : new Date(0);
              const dateB = b.timestamp ? new Date(b.timestamp) : new Date(0);
              return dateA.getTime() - dateB.getTime();
            });

          return {
            ...conv,
            messages: updatedMessages,
            lastMessage: newMessage.body || (newMessage.type === "audio" ? "Áudio" : "Mídia"),
            lastMessageAt: newMessage.timestamp,
            unread: isActive ? 0 : (conv.unread || 0) + 1,
            _count: {
              messages: (conv._count?.messages || 0) + 1
            }
          };
        });

        // Move conversa atualizada para o topo da lista da barra lateral
        return updated.sort((a: AppContact, b: AppContact) => {
          const dateA = a.lastMessageAt ? new Date(a.lastMessageAt) : new Date(0);
          const dateB = b.lastMessageAt ? new Date(b.lastMessageAt) : new Date(0);
          return dateB.getTime() - dateA.getTime();
        });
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

    if (currentContact && !loadedHistoriesRef.current.has(contactId)) {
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

      if (type === "text" || type === "template") {
        headers["Content-Type"] = "application/json";
      }

      let finalBody;
      if (type === "text") {
        finalBody = JSON.stringify({ text: payload });
      } else if (type === "template") {
        // Garantia absoluta de que a chave 'variables' vai existir no JSON
        // mesmo que o ChatArea tenha esquecido de enviar.
        finalBody = JSON.stringify({
          templateName: payload.templateName,
          language: payload.language || 'pt_BR',
          variables: Array.isArray(payload.variables) ? payload.variables : []
        });
      } else {
        finalBody = payload; 
      }

      const response = await fetch(url, {
        method: "POST",
        headers,
        body: finalBody,
      });

      if (!response.ok) throw new Error("Erro ao enviar");

      markAsRead(contactId);

    } catch (err) {
      console.error("Erro ao enviar", err);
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