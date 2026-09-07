// src/components/ChatArea.tsx
import React, { useState, useEffect, useRef } from "react";
import {
  Info,
  Paperclip,
  Send,
  FileText,
  PauseCircle,
  PlayCircle,
  Loader,
  Mic,
  StopCircle,
  Trash2,
  AlertTriangle,
  Clock,
  Zap,
  X,
  Unlock,
  Check,
  CheckCheck,
} from "lucide-react";

// ===================================================================
// TIPOS E INTERFACES
// ===================================================================

interface Message {
  id?: string | number;
  role: "USER" | "MODEL";
  type: "text" | "image" | "audio" | "video" | "document" | "template" | "system_intent";
  body: string;
  mediaUrl?: string | null;
  timestamp: string | Date;
  status?: string;
  contactId?: string;
}

interface Conversation {
  id: string;
  name: string;
  profilePic?: string;
  botStatus?: "ACTIVE" | "PAUSED";
  lastCustomerMessageAt?: string | Date | null;
  tenantId?: string; // Necessário para o Socket room
  is24hWindowOpen?: boolean;
}

interface Template {
  id: string;
  name: string;
  category: string;
  language?: string;
  status: "APPROVED" | "REJECTED" | "PENDING" | "DRAFT" | "PAUSED";
  components: any[];
}

const API_URL = import.meta.env.VITE_BACKEND_API_URL || "http://localhost:3000";
const MEDIA_BASE_URL = import.meta.env.VITE_MEDIA_BASE_URL;

// ===================================================================
// UTILS
// ===================================================================

const getFullMediaUrl = (path: string | null | undefined) => {
  if (!path) return undefined;
  if (path.startsWith("http") || path.startsWith("blob:")) return path;
  const cleanPath = path.startsWith("/") ? path.substring(1) : path;
  return `${MEDIA_BASE_URL}/${cleanPath}`;
};

// Transforma a tag do Gemini em texto legível
const formatarTagDinamica = (textoTag: string) => {
  if (!textoTag) return "⚡ Ação de sistema acionada";
  const match = textoTag.match(/\[ACAO:([^\]|]+)/i);

  if (match && match[1]) {
    const acaoCrua = match[1].trim();
    const acaoFormatada = acaoCrua
      .split('_')
      .map(palavra => palavra.charAt(0).toUpperCase() + palavra.slice(1).toLowerCase())
      .join(' ');
    return `⚡ Automação: ${acaoFormatada}`;
  }
  return "⚡ Ação de sistema acionada";
};

// ===================================================================
// SUB-COMPONENTES VISUAIS
// ===================================================================

const ProfilePicture: React.FC<{
  src?: string;
  name?: string;
  className?: string;
}> = ({ src, name, className }) => (
  <img
    src={
      src ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(name || "User")}&background=random`
    }
    alt={name}
    className={className}
    onError={(e) =>
      (e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(name || "User")}&background=random`)
    }
  />
);

// Função para renderizar o status da mensagem com os ícones apropriados
const renderMessageStatus = (status?: string) => {
  // Se não tiver status ainda, mostra um tique cinza (enviando)
  if (!status) return <Check size={14} className="text-slate-400 dark:text-slate-500" />;

  switch (status.toLowerCase()) {
    case 'sent':
      // Enviado (1 Tique cinza)
      return <Check size={14} className="text-slate-400 dark:text-slate-500" />;
    case 'delivered':
      // Entregue (2 Tiques cinzas)
      return <CheckCheck size={14} className="text-slate-400 dark:text-slate-500" />;
    case 'read':
      // Lido (2 Tiques azuis)
      return <CheckCheck size={14} className="text-blue-500" />;
    case 'failed':
      // Erro (Triângulo vermelho)
      return <AlertTriangle size={12} className="text-red-500" />;
    default:
      // Fallback
      return <Check size={14} className="text-slate-400 dark:text-slate-500" />;
  }
};

const MessageBubble: React.FC<{ message: Message }> = ({ message }) => {
  const isMine = message.role === "MODEL";
  const mediaUrl = getFullMediaUrl(message.mediaUrl);

  // Intercepta a Intenção de Sistema ANTES de desenhar o balão
  if (message.type === "system_intent") {
    const textoAmigavel = formatarTagDinamica(message.body);
    return (
      <div className="flex justify-center w-full my-4 select-none">
        <span className="bg-slate-800/90 dark:bg-slate-800 text-slate-300 text-[11px] uppercase tracking-wider font-bold px-4 py-1.5 rounded-full shadow-sm border border-slate-700/50 backdrop-blur-sm">
          {textoAmigavel}
        </span>
      </div>
    );
  }

  // Renderização especial para mensagens do tipo "template"
  const renderContent = () => {
    if (message.type === "template") {
      return (
        <div className="bg-saas-blue/5 dark:bg-white/5 p-2.5 rounded-lg border border-dashed border-saas-blue/30">
          <p className="text-[10px] font-bold uppercase mb-2 flex items-center gap-1 text-saas-blue opacity-80">
            <Zap size={12} /> Modelo Enviado
          </p>

          {/* Se tiver mídia no template, agora o front desenha! */}
          {mediaUrl && (
            <a href={mediaUrl} target="_blank" rel="noopener noreferrer" className="block cursor-pointer mb-2">
              <img
                src={mediaUrl}
                alt="Mídia Template"
                className="max-w-[240px] w-full h-auto rounded-lg object-cover bg-black/10"
              />
            </a>
          )}

          <p className="text-[14px] whitespace-pre-wrap leading-relaxed break-words">{message.body}</p>

          {/* Aviso educativo para o usuário entender porque os botões não aparecem */}
          <p className="text-[9px] text-text-secondary mt-2 pt-2 border-t border-dashed border-border text-right italic opacity-70">
            *Botões interativos aparecem apenas no celular do cliente.
          </p>
        </div>
      );
    }

    switch (message.type) {
      case "image":
        return (
          <div className="flex flex-col">
            <a
              href={mediaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block cursor-pointer"
            >
              <img
                src={mediaUrl}
                alt="Mídia"
                className="max-w-sm w-full h-auto rounded-lg object-cover min-h-[100px] bg-black/10 dark:bg-white/5 mb-1"
              />
            </a>
            {message.body && (
              <p className="text-sm mt-1 px-1 whitespace-pre-wrap break-words">
                {message.body}
              </p>
            )}
          </div>
        );
      case "audio":
        return <audio controls className="h-8 w-[240px] mt-1" src={mediaUrl} />;
      case "video":
        return (
          <video
            controls
            className="max-w-xs w-full rounded-lg"
            src={mediaUrl}
          />
        );
      case "document":
        return (
          <a
            href={mediaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center p-3 bg-black/5 dark:bg-white/10 rounded-lg gap-3"
          >
            <FileText size={24} className="text-red-500" />
            <span className="text-sm font-medium truncate">
              {message.body || "Documento"}
            </span>
          </a>
        );
      default:
        return (
          <p className="text-[15px] leading-relaxed whitespace-pre-wrap break-all">
            {message.body}
          </p>
        );
    }
  };

  return (
    <div
      className={`flex w-full mb-2 ${isMine ? "justify-end" : "justify-start"}`}
    >
      <div
        className={`relative max-w-[85%] md:max-w-[65%] rounded-xl shadow-sm p-3 
        ${isMine ? "bg-bubble-mine text-text-primary rounded-tr-none" : "bg-bubble-other text-text-primary rounded-tl-none"}`}
      >
        {renderContent()}
        <div className="flex justify-end items-center gap-1 mt-1">
          <span className="text-[10px] opacity-70">
            {new Date(message.timestamp).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
          {isMine && (
            // Status da mensagem (enviado, entregue, lido, erro)
            <span className="ml-1 flex items-center justify-center">
              {renderMessageStatus(message.status)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

// ===================================================================
// MODAIS (Selector & Variables)
// ===================================================================

const TemplateSelectorModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSend: (t: Template) => void;
}> = ({ isOpen, onClose, onSend }) => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      const token = localStorage.getItem("crm_token");
      fetch(`${API_URL}/templates`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => setTemplates(data))
        .catch((err) => console.error(err))
        .finally(() => setIsLoading(false));
    }
  }, [isOpen]);

  const handleSelectTemplate = (template: Template) => {
    if (template.status === "REJECTED" || template.status === "PAUSED")
      return alert("Template bloqueado.");
    if (template.status === "DRAFT") return alert("Template em rascunho.");
    onSend(template);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-surface w-full max-w-lg rounded-2xl shadow-2xl border border-border flex flex-col max-h-[80vh]">
        <div className="p-4 border-b border-border flex justify-between items-center bg-page/50">
          <h3 className="font-bold text-text-primary flex items-center gap-2">
            <Zap size={18} className="text-saas-blue" /> Selecionar Modelo
          </h3>
          <button onClick={onClose}>
            <X size={20} className="text-text-secondary hover:text-red-500" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {isLoading ? (
            <div className="text-center py-10">
              <Loader className="animate-spin mx-auto text-saas-blue" />
            </div>
          ) : templates.length === 0 ? (
            <p className="text-center text-text-secondary">Nenhum template.</p>
          ) : (
            templates.map((t) => (
              <div
                key={t.id}
                onClick={() => handleSelectTemplate(t)}
                className={`border rounded-xl p-3 cursor-pointer hover:border-saas-blue hover:bg-saas-blue/5 transition-all ${t.status !== "APPROVED" ? "opacity-50 pointer-events-none bg-red-50" : ""}`}
              >
                <div className="flex justify-between mb-1">
                  <span className="font-bold text-sm text-text-primary">
                    {t.name}
                  </span>{" "}
                  <span className="text-[10px] bg-green-100 text-green-700 px-1 rounded">
                    {t.status}
                  </span>
                </div>
                <p className="text-xs text-text-secondary line-clamp-2">
                  {t.components.find((c: any) => c.type === "BODY")?.text}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

const TemplateVariablesModal: React.FC<{
  isOpen: boolean;
  template: Template | null;
  contactName: string;
  onCancel: () => void;
  onConfirm: (v: string[]) => void;
}> = ({ isOpen, template, contactName, onCancel, onConfirm }) => {
  if (!isOpen || !template) return null;
  const body = template.components.find((c: any) => c.type === "BODY");
  const matches = body?.text.match(/{{\d+}}/g) || [];
  const [values, setValues] = useState<string[]>([]);

  useEffect(() => {
    const init = Array(matches.length).fill("");
    if (matches.length > 0 && contactName) init[0] = contactName.split(" ")[0];
    setValues(init);
  }, [template, isOpen, contactName]); // Adicionado contactName nas dependências

  const handleSubmit = () => {
    if (values.some((v) => !v.trim()))
      return alert("Preencha todas as variáveis.");
    onConfirm(values);
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-surface w-full max-w-lg rounded-2xl shadow-xl border border-border">
        <div className="p-4 border-b border-border flex justify-between items-center">
          <h3 className="font-bold text-text-primary flex items-center gap-2">
            Preencher Variáveis
          </h3>
          <button onClick={onCancel}>
            <X size={20} />
          </button>
        </div>
        <div className="p-4 space-y-4">
          <div className="bg-page p-3 rounded-lg text-sm whitespace-pre-wrap border border-border font-mono text-text-secondary">
            {body?.text}
          </div>
          <div className="space-y-3">
            {values.map((v, i) => (
              <div key={i}>
                <label className="text-xs font-bold text-text-secondary uppercase mb-1 flex justify-between">
                  <span>Variável {`{{${i + 1}}}`}</span>
                  {i === 0 && (
                    <span className="text-saas-blue text-[10px]">
                      Automático
                    </span>
                  )}
                </label>
                <input
                  type="text"
                  value={v}
                  onChange={(e) => {
                    const n = [...values];
                    n[i] = e.target.value;
                    setValues(n);
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-input text-text-primary"
                />
              </div>
            ))}
          </div>
        </div>
        <div className="p-4 border-t border-border flex justify-end gap-2 bg-page/30">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded text-text-secondary"
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            className="px-5 py-2 rounded bg-saas-blue text-white"
          >
            Enviar
          </button>
        </div>
      </div>
    </div>
  );
};

// ===================================================================
// COMPONENTE PRINCIPAL: ChatArea
// ===================================================================

interface ChatAreaProps {
  contact?: Conversation;
  messages: Message[];
  onSendMessage: (payload: any, type: "text" | "media" | "template") => void;
  onInfoClick: () => void;
  isInfoOpen: boolean;
  onBack: () => void;
  tenantStatus: 'ACTIVE' | 'TRIAL' | 'OVERDUE' | 'CANCELED' | 'BANNED' | 'INACTIVE';
}

export const ChatArea: React.FC<ChatAreaProps> = ({
  contact,
  messages,
  onSendMessage,
  onInfoClick,
  isInfoOpen,
  tenantStatus,
  onBack,
}) => {
  // Verifica se pode enviar mensagem
  const isPlanActive = tenantStatus === "ACTIVE" || tenantStatus === "TRIAL";



  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  // Estados de Gravação
  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<any>(null);

  // Estados de Template e Unlock
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(
    null,
  );
  const [isVariablesModalOpen, setIsVariablesModalOpen] = useState(false);
  const [forceUnlock, setForceUnlock] = useState(false);



  const contactIdRef = useRef(contact?.id);

  // Atualiza a ref sempre que o contato mudar
  useEffect(() => {
    contactIdRef.current = contact?.id;
  }, [contact?.id]);



  // --- LÓGICA DE BLOQUEIO 24H ---
  const windowOpen = !!contact?.is24hWindowOpen;

  // Lógica de bloqueio combinada (Janela 24h + Pagamento)
  // Se o plano não está ativo, bloqueia tudo independente da janela de 24h
  const isInputBlocked =
    !isPlanActive ||
    (contact?.botStatus === "PAUSED" && !windowOpen && !forceUnlock);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (isRecording) {
      timerIntervalRef.current = setInterval(
        () => setRecordingTime((prev) => prev + 1),
        1000,
      );
    } else {
      clearInterval(timerIntervalRef.current);
    }
    return () => clearInterval(timerIntervalRef.current);
  }, [isRecording]);

  const handleForceUnlock = () => {
    const confirm = window.confirm(
      "⚠️ ATENÇÃO: Enviar mensagem fora da janela de 24h sem ser Template pode causar BLOQUEIO do seu número pela Meta.\n\nDeseja liberar o teclado mesmo assim?",
    );
    if (confirm) setForceUnlock(true);
  };



  const handleSendMessage = () => {
    if (!newMessage.trim()) return;

    onSendMessage(newMessage, "text");
    setNewMessage("");
  };

  const handleSelectTemplate = (template: Template) => {
    setIsTemplateModalOpen(false);
    setSelectedTemplate(template);
    const body = template.components.find((c: any) => c.type === "BODY");
    const varCount = (body?.text.match(/{{\d+}}/g) || []).length;
    if (varCount > 0) setIsVariablesModalOpen(true);
    else sendTemplateToBackend(template, []);
  };

  const sendTemplateToBackend = (
    template: Template,
    variables: string[],
  ) => {
    if (!contact) return;

    onSendMessage(
      {
        templateName: template.name,
        language: template.language || "pt_BR",
        variables,
      },
      "template"
    );

    setSelectedTemplate(null);
    setIsVariablesModalOpen(false);
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);

    const formData = new FormData();
    formData.append("file", file);

    onSendMessage(formData, "media");

    setIsUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const startRecording = async () => {
    if (!navigator.mediaDevices) return alert("Microfone não detectado");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        setRecordedBlob(
          new Blob(audioChunksRef.current, { type: "audio/webm" }),
        );
        stream.getTracks().forEach((t) => t.stop());
      };
      recorder.start();
      setIsRecording(true);
      setRecordingTime(0);
    } catch (err) {
      alert("Erro ao acessar microfone");
    }
  };
  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  };
  const cancelRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
    setRecordedBlob(null);
  };
  const sendRecordedAudio = () => {
    if (!recordedBlob) return;

    setIsUploading(true);

    const file = new File([recordedBlob], `audio-${Date.now()}.webm`, {
      type: recordedBlob.type,
    });

    const formData = new FormData();
    formData.append("file", file);

    onSendMessage(formData, "media");

    setRecordedBlob(null);
    setIsUploading(false);
  };

  const handleToggleBotStatus = async () => {
    if (!contact) return;
    const newStatus = contact.botStatus === "ACTIVE" ? "PAUSED" : "ACTIVE";
    if (
      newStatus === "PAUSED" &&
      !window.confirm(`Deseja PAUSAR o robô para assumir?`)
    )
      return;
    const token = localStorage.getItem("crm_token");
    try {
      await fetch(`${API_URL}/bot-actions/${contact.id}/status`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

    } catch (e) {
      console.error(e);
    }
  };

  if (!contact)
    return (
      <div className="flex-1 flex justify-center items-center bg-page text-text-secondary select-none">
        Selecione uma conversa
      </div>
    );

  const isBotPaused = contact.botStatus === "PAUSED";
  const formatTime = (s: number) =>
    `${Math.floor(s / 60)
      .toString()
      .padStart(2, "0")}:${(s % 60).toString().padStart(2, "0")}`;

  return (
    <div className="flex flex-col min-h-screen w-full bg-[#EFE7DD] dark:bg-[#0b141a] ">
      <div className="absolute inset-0 z-0 opacity-[0.06] dark:opacity-[0.04] pointer-events-none bg-[url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png')]"></div>

      {/* HEADER */}
      <div className="shrink-0 h-[64px] mt-16 px-4 py-2 bg-surface border-b border-border flex items-center justify-between">
        <div
          className={`flex items-center  space-x-3 cursor-pointer overflow-hidden mr-4`}
          onClick={onInfoClick}
        >
          {/* Botão voltar para Mobile */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onBack();
            }}
            className="md:hidden p-2 -ml-2 text-text-secondary"
          >
            <X size={20} />
          </button>
          <ProfilePicture
            src={contact.profilePic}
            name={contact.name}
            className="w-10 h-10 rounded-full object-cover"
          />
          <div className="min-w-0">
            <h2 className="font-semibold text-text-primary truncate">
              {contact.name}
            </h2>
            <div className="flex items-center gap-1.5 text-xs">
              {isBotPaused ? (
                <span className="text-orange-600 font-medium bg-orange-100 dark:bg-orange-900/30 px-1.5 rounded">
                  Atendimento Humano
                </span>
              ) : (
                <span className="text-saas-blue flex items-center gap-1">
                  Bot Ativo{" "}
                  <span className="w-1.5 h-1.5 bg-saas-blue rounded-full animate-pulse"></span>
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2 text-text-secondary">
          <button
            onClick={handleToggleBotStatus}
            className={`p-2 rounded-full transition-colors ${isBotPaused ? "bg-orange-100 text-orange-600 hover:bg-orange-200" : "hover:bg-page"}`}
          >
            {isBotPaused ? <PlayCircle size={20} /> : <PauseCircle size={20} />}
          </button>
          <div className="h-6 w-px bg-border mx-1 hidden sm:block"></div>
          <button
            onClick={onInfoClick}
            className={`p-2 hover:bg-page rounded-full transition-colors ${isInfoOpen ? "text-saas-blue bg-saas-blue/10" : ""}`}
          >
            <Info size={20} />
          </button>
        </div>
      </div>

      {/* LISTA DE MENSAGENS */}
      <div className="flex-1 min-h-0 overflow-y-auto p-4 relative space-y-2 scrollbar-thin scrollbar-thumb-black/20 dark:scrollbar-thumb-white/20">
        {messages.map((msg, index) => (
          <MessageBubble key={msg.id || index} message={msg} />
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* ÁREA DE INPUT */}
      <div className="shrink-0 px-3 py-0 bg-surface border-t border-border ">
        {/* 1. VERIFICAÇÃO DE PAGAMENTO (Nível Mais Alto) */}
        {!isPlanActive ? (
          <div className="flex flex-col items-center justify-center p-4 bg-red-50 dark:bg-red-900/10 rounded-xl border border-red-200 animate-in slide-in-from-bottom-2">
            <div className="flex items-center gap-2 text-red-700 dark:text-red-500 font-bold mb-1">
              <AlertTriangle size={18} />
              {tenantStatus === "CANCELED"
                ? "Assinatura Cancelada"
                : tenantStatus === "INACTIVE"
                  ? "Conta Inativa"
                  : "Pagamento Pendente"}
            </div>
            <p className="text-xs text-red-600 dark:text-red-400 mb-3 text-center">
              {tenantStatus === "INACTIVE"
                ? "Sua conta ainda não foi ativada. Contate o suporte para liberar o sistema."
                : "Seu acesso de envio está suspenso. Regularize para voltar a responder seus leads."}
            </p>
            {/* Esconde o botão de pagar se ele for apenas Inativo manual */}
            {tenantStatus !== "INACTIVE" && (
              <a
                href="http://superfacilita.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-red-600 text-white px-6 py-2 rounded-full font-bold text-sm hover:bg-red-700 transition-colors"
              >
                Regularizar Agora
              </a>
            )}
          </div>
        ) : isInputBlocked ? (
          // 2. VERIFICAÇÃO DE JANELA 24H (Nível Intermediário - Só entra se pagou)
          <div className=" shrink-0 py-20 flex flex-col items-center justify-center p-4 bg-amber-50 dark:bg-amber-900/10 rounded-xl border border-amber-200 dark:border-amber-800/30 animate-in slide-in-from-bottom-2">
            <div className="flex items-center gap-2 text-amber-700 dark:text-amber-500 font-bold mb-1">
              <Clock size={18} /> Janela de 24h Fechada
            </div>
            <p className="text-xs text-amber-600 dark:text-amber-400 mb-3 text-center max-w-md">
              O cliente não interagiu nas últimas 24h.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setIsTemplateModalOpen(true)}
                className="flex items-center gap-2 bg-saas-blue hover:bg-saas-blue/90 text-white px-5 py-2 rounded-full shadow-lg font-medium text-xs"
              >
                <Zap size={14} fill="currentColor" /> Selecionar Template
              </button>
              <button
                onClick={handleForceUnlock}
                className="flex items-center gap-2 bg-transparent hover:bg-amber-100 dark:hover:bg-amber-900/40 text-amber-700 dark:text-amber-500 px-4 py-2 rounded-full border border-amber-200 dark:border-amber-800 transition-colors text-xs font-bold"
              >
                <Unlock size={14} /> Liberar Teclado
              </button>
            </div>
          </div>
        ) : (
          // 3. INPUT LIBERADO (Só chega aqui se pagou E janela está aberta)
          <div className=" shrink-0 px-3 py-2 bg-surface border-t border-border">
            {/* Aviso de Bot Ativo (Informativo apenas) */}
            {!isBotPaused && (
              <div className="flex justify-center mb-1 ">
                <div className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 text-[10px] px-3 py-0.5 rounded-full shadow-sm flex items-center gap-2 border border-blue-200 dark:border-blue-800">
                  <Info size={10} />
                  <span>O Robô está no controle. Pause para intervir.</span>
                </div>
              </div>
            )}

            {/* Aviso de Force Unlock */}
            {forceUnlock && (
              <div className="  bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-[10px] px-3 py-1 rounded flex items-center justify-center gap-2 border border-red-100 dark:border-red-900/50">
                <AlertTriangle size={10} />
                <span>
                  Modo de Risco Ativo: Teclado liberado fora da janela de 24h.
                </span>
              </div>
            )}
            <div className=" flex items-end gap-2 max-w-screen-xl mx-auto w-full">
              <div className="flex pb-1 gap-1">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={!isBotPaused || isUploading}
                  className="p-1 text-text-secondary hover:text-saas-blue transition-colors disabled:opacity-50"
                >
                  <Paperclip size={24} />
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  onChange={handleFileChange}
                />
              </div>
              <div className="flex-1 bg-input rounded-xl border border-transparent focus-within:border-border transition-colors min-h-[48px] flex items-center px-4 py-1">
                {isRecording ? (
                  <div className="flex-1 flex items-center justify-between text-red-500">
                    <div className="flex items-center gap-3">
                      <span className="animate-pulse">
                        <Mic size={20} />
                      </span>
                      <span className="font-mono text-lg font-medium text-text-primary">
                        {formatTime(recordingTime)}
                      </span>
                    </div>
                    <button
                      onClick={cancelRecording}
                      className="text-text-secondary hover:text-red-500 font-medium text-sm"
                    >
                      Cancelar
                    </button>
                  </div>
                ) : recordedBlob ? (
                  <div className="flex-1 flex items-center gap-3 py-1">
                    <button
                      onClick={() => setRecordedBlob(null)}
                      className="p-1 hover:bg-red-100 text-red-500 rounded-full"
                    >
                      <Trash2 size={18} />
                    </button>
                    <audio
                      controls
                      src={URL.createObjectURL(recordedBlob)}
                      className="h-8 flex-1"
                    />
                  </div>
                ) : (
                  <textarea
                    ref={textAreaRef}
                    rows={1}
                    placeholder={
                      isBotPaused
                        ? "Digite uma mensagem... Apertar Ctrl+Enter para enviar."
                        : "Bot está conversando... "
                    }
                    disabled={!isBotPaused && !forceUnlock}
                    value={newMessage}
                    onChange={(e) => {
                      setNewMessage(e.target.value);
                      e.target.style.height = "auto";
                      e.target.style.height =
                        Math.min(e.target.scrollHeight, 120) + "px";
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    className="w-full bg-transparent border-none outline-none focus:outline-none focus:ring-0
                    focus:ring-offset-0 text-text-primary placeholder-text-secondary/50 resize-none
                    py-1 max-h-[120px] text-[15px] disabled:cursor-not-allowed"
                  />
                )}
              </div>
              <div className="pb-1">
                {newMessage.trim() || recordedBlob ? (
                  <button
                    onClick={
                      recordedBlob ? sendRecordedAudio : handleSendMessage
                    }
                    disabled={isUploading}
                    className="p-3 bg-saas-blue text-white rounded-full shadow-md hover:bg-saas-blue/90 transition-transform active:scale-95 flex items-center justify-center"
                  >
                    {isUploading ? (
                      <Loader size={20} className="animate-spin" />
                    ) : (
                      <Send size={20} className="ml-0.5" />
                    )}
                  </button>
                ) : (
                  <button
                    onClick={isRecording ? stopRecording : startRecording}
                    disabled={!isBotPaused && !forceUnlock}
                    className={`p-3 rounded-full shadow-md transition-all flex items-center justify-center ${isRecording ? "bg-red-500 text-white animate-pulse" : "bg-saas-blue text-white hover:bg-saas-blue/90 disabled:bg-gray-300 disabled:text-gray-500"}`}
                  >
                    {isRecording ? <StopCircle size={20} /> : <Mic size={20} />}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <TemplateSelectorModal
        isOpen={isTemplateModalOpen}
        onClose={() => setIsTemplateModalOpen(false)}
        onSend={handleSelectTemplate}
      />
      <TemplateVariablesModal
        isOpen={isVariablesModalOpen}
        template={selectedTemplate}
        contactName={contact.name}
        onCancel={() => {
          setIsVariablesModalOpen(false);
          setSelectedTemplate(null);
        }}
        onConfirm={(variables) => {
          if (!selectedTemplate) return;
          sendTemplateToBackend(selectedTemplate, variables);
        }}
      />
    </div>
  );
};
