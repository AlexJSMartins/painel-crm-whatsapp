// src/components/ChatArea.tsx
import React, { useState, useEffect, useRef } from 'react';
import {
  Phone, Video, Info, MoreVertical, Plus, Paperclip, Send, FileText,
  PauseCircle, PlayCircle, Loader, ArrowLeft, Mic, StopCircle, Trash2, Image as ImageIcon, AlertTriangle
} from 'lucide-react';

// --- Definição de Tipos ---
interface Message {
  id?: string | number;
  role: 'USER' | 'MODEL';
  type: 'text' | 'image' | 'audio' | 'video' | 'document';
  body: string;
  mediaUrl?: string | null;
  timestamp: string | Date;
  status?: string;
}

interface Conversation {
  id: string;
  name: string;
  profilePic?: string;
  botStatus?: 'ACTIVE' | 'PAUSED';
}

const ProfilePicture: React.FC<{ src?: string; name?: string; className?: string }> = ({ src, name, className }) => {
  return (
    <img 
      src={src || `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'User')}&background=random`} 
      alt={name} 
      className={className} 
    />
  );
};

// CORREÇÃO: Removido import.meta.env para compatibilidade com o ambiente ES2015 do preview.
// No seu projeto local (Vite), você pode usar: import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3000'
const API_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3000';
const MEDIA_BASE_URL = import.meta.env.VITE_MEDIA_BASE_URL;

// ===================================================================
// FUNÇÃO DE TRATAMENTO DE URL
// ===================================================================
const getFullMediaUrl = (path: string | null | undefined) => {
  if (!path) return undefined;
  if (path.startsWith('http') || path.startsWith('blob:')) {
    return path;
  }
  // Remove barra inicial se houver para evitar // no meio
  const cleanPath = path.startsWith('/') ? path.substring(1) : path;
  return `${MEDIA_BASE_URL}/${cleanPath}`;
};

// ===================================================================
// SUB-COMPONENTE: MessageBubble (Melhorado)
// ===================================================================
interface MessageBubbleProps {
  message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === 'USER';
  const mediaUrl = getFullMediaUrl(message.mediaUrl);
  
  // Estado para controlar erro de carregamento da imagem individualmente
  const [imgError, setImgError] = useState(false);

  const renderContent = () => {
    switch (message.type) {
      case 'image':
        return (
          <div className="flex flex-col">
            {imgError ? (
                // Fallback se a imagem quebrar: Mostra um link texto
                <a href={mediaUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-3 bg-red-50 rounded border border-red-100">
                    <AlertTriangle size={20} className="text-red-500" />
                    <div className="flex flex-col">
                        <span className="text-xs text-red-500 font-bold">Erro ao carregar imagem</span>
                        <span className="text-xs underline text-blue-600">Clique para tentar abrir</span>
                    </div>
                </a>
            ) : (
                <a href={mediaUrl} target="_blank" rel="noopener noreferrer" className="block cursor-pointer">
                    <img
                    src={mediaUrl} 
                    alt="Mídia"
                    className="max-w-xs w-full h-auto rounded-lg object-cover min-h-[100px] bg-slate-200"
                    onError={(e) => {
                        console.error("Erro carregando imagem:", mediaUrl);
                        setImgError(true);
                    }}
                    />
                </a>
            )}
            
            {/* Só mostra o texto se ele NÃO for a tag automática do sistema */}
            {message.body && 
             !message.body.toLowerCase().includes('[image') && 
             !message.body.toLowerCase().includes('[imagem') && (
              <p className="text-sm mt-2 px-1 whitespace-pre-wrap">{message.body}</p>
            )}
          </div>
        );
      
      case 'document':
        return (
          <a
            href={mediaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center p-3 bg-slate-500/10 hover:bg-slate-500/20 rounded-lg transition-colors"
          >
            <FileText className="text-slate-600 mr-3 flex-shrink-0" size={32} />
            <span className="text-sm text-slate-800 font-medium break-all whitespace-pre-wrap">
              {message.body && !message.body.startsWith('[') ? message.body : 'Visualizar Documento'}
            </span>
          </a>
        );
      
      case 'video':
        return (
          <div className="max-w-xs w-full">
            <video controls className="w-full rounded-lg bg-black" src={mediaUrl}>
              Seu navegador não suporta vídeos.
            </video>
             <a href={mediaUrl} target="_blank" rel="noreferrer" className="text-xs text-blue-500 underline mt-1 block">Abrir vídeo externo</a>
          </div>
        );
      
      case 'audio':
        return (
          <div className="flex flex-col min-w-[250px]">
            <audio controls preload="metadata" className="w-full h-10" src={mediaUrl}>
              Seu navegador não suporta áudio.
            </audio>
            {/* Backup link */}
            <a href={mediaUrl} target="_blank" rel="noreferrer" className="text-[10px] text-gray-400 mt-1 ml-1 hover:text-blue-500 flex items-center gap-1">
               Problemas? Ouvir externamente
            </a>
          </div>
        );
      
      default:
        return <p className="text-sm break-words p-2 whitespace-pre-wrap">{message.body}</p>;
    }
  };

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`message-bubble max-w-[85%] md:max-w-[70%] rounded-lg shadow-sm ${
          isUser 
            ? 'bg-primary text-slate-800 dark:bg-green-700 dark:text-white rounded-tr-none' 
            : 'bg-white text-slate-800 dark:bg-gray-700 dark:text-slate-200 rounded-tl-none'
        } 
        ${message.type !== 'text' ? 'p-2' : 'px-3 py-2'}`}
      >
        {renderContent()}
        <span className={`text-[10px] leading-none ${isUser ? 'text-slate-600 dark:text-slate-300' : 'text-gray-400'} block mt-1 text-right opacity-80`}>
          {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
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
  onInfoClick: () => void;
  isInfoOpen: boolean; 
  onBack: () => void;
}

export const ChatArea: React.FC<ChatAreaProps> = ({ contact, messages, onInfoClick, isInfoOpen, onBack }) => {
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<any>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

   // 1. MARCAR COMO LIDA (Com Token)
  useEffect(() => {
    if (contact && messages.length > 0) {
      const lastMsg = messages[messages.length - 1];
      if (lastMsg.role === 'USER') {
         const token = localStorage.getItem('crm_token'); // <--- Pega token
         if (token) {
             fetch(`${API_URL}/bot-actions/${contact.id}/read`, { 
                 method: 'POST',
                 headers: { 
                     'Content-Type': 'application/json',
                     'Authorization': `Bearer ${token}` // <--- Envia token
                 }
             }).catch(err => console.error("Erro ao marcar como lida manualmente:", err));
         }
      }
    }
  }, [contact, messages]);
  
  useEffect(() => {
    if (isRecording) {
      timerIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } else if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
    }
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [isRecording]);

  // 2. ENVIAR MENSAGEM DE TEXTO (Com Token)
  const handleSendMessage = async () => {
    if (newMessage.trim() === '' || !contact) return;
    const textToSend = newMessage;
    setNewMessage('');
    const token = localStorage.getItem('crm_token'); // <--- Pega token

    try {
      const response = await fetch(`${API_URL}/bot-actions/${contact.id}/message`, {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` // <--- Envia token
        },
        body: JSON.stringify({ text: textToSend }),
      });
      if (!response.ok) throw new Error('Falha ao enviar a mensagem do servidor');
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
      setNewMessage(textToSend);
    }
  };
  
  const formatTime = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  const startRecording = async () => {
    if (!navigator.mediaDevices) {
      alert("Seu navegador não suporta gravação de áudio.");
      return;
    }
    try {
      const constraints = { 
        audio: {
          channelCount: 1, 
          sampleRate: 48000, 
          echoCancellation: { ideal: true },
          noiseSuppression: { ideal: true },
          autoGainControl: { ideal: true },
          googEchoCancellation: true,
          googAutoGainControl: true,
          googNoiseSuppression: true,
          googHighpassFilter: true
        } as any 
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      const mimeType = MediaRecorder.isTypeSupported('audio/webm; codecs=opus') ? 'audio/webm; codecs=opus' : 'audio/webm';
      const recorder = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 96000 });

      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];
      setRecordedBlob(null);
      setRecordingTime(0);

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
        setRecordedBlob(audioBlob);
        stream.getTracks().forEach(track => track.stop()); 
      };

      recorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Erro ao acessar microfone:", err);
      alert("Permissão do microfone negada ou erro de hardware.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const cancelRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
    }
    setRecordedBlob(null);
    setIsRecording(false);
    setRecordingTime(0);
    audioChunksRef.current = [];
  };
  
  // 3. ENVIAR ÁUDIO GRAVADO (Com Token - SEM Content-Type)
  const sendRecordedAudio = async () => {
    if (!recordedBlob || !contact) return;
    setIsUploading(true);
    const audioFile = new File([recordedBlob], `audio-${Date.now()}.webm`, { type: recordedBlob.type });
    const formData = new FormData();
    formData.append('file', audioFile);
    
    const token = localStorage.getItem('crm_token'); // <--- Pega token

    try {
      const response = await fetch(`${API_URL}/bot-actions/${contact.id}/media`, { 
          method: 'POST', 
          headers: {
              'Authorization': `Bearer ${token}` // <--- Envia token (SEM Content-Type aqui!)
          },
          body: formData 
      });
      if (!response.ok) throw new Error('Falha no upload do áudio.');
      setRecordedBlob(null); 
    } catch (error) {
      console.error("Erro ao enviar áudio:", error);
      alert('Ocorreu um erro ao enviar o áudio. Tente novamente.');
    } finally {
      setIsUploading(false);
    }
  };

  // 4. ALTERAR STATUS DO BOT (Com Token)
  const handleToggleBotStatus = async () => {
    if (!contact) return;
    const isPausing = contact.botStatus !== 'PAUSED';
    const confirmationMessage = isPausing
      ? "Tem certeza que deseja pausar o bot e assumir o controle?"
      : "Tem certeza que deseja reativar o bot?";

    if (window.confirm(confirmationMessage)) {
      const newStatus = isPausing ? 'PAUSED' : 'ACTIVE';
      const token = localStorage.getItem('crm_token'); // <--- Pega token

      try {
        await fetch(`${API_URL}/bot-actions/${contact.id}/status`, {
          method: 'POST',
          headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}` // <--- Envia token
          },
          body: JSON.stringify({ status: newStatus }),
        });
      } catch (error) {
        console.error("Erro ao alternar status do bot:", error);
      }
    }
  };

  // 5. ENVIAR ARQUIVO/ANEXO (Com Token - SEM Content-Type)
  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !contact) return;
    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    
    const token = localStorage.getItem('crm_token'); // <--- Pega token

    try {
      const response = await fetch(`${API_URL}/bot-actions/${contact.id}/media`, { 
          method: 'POST', 
          headers: {
              'Authorization': `Bearer ${token}` // <--- Envia token (SEM Content-Type aqui!)
          },
          body: formData 
      });
      if (!response.ok) throw new Error('Falha no upload do arquivo.');
    } catch (error) {
      console.error("Erro:", error);
      alert('Ocorreu um erro ao enviar o anexo.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  if (!contact) {
    return (
      <div className="flex-1 flex justify-center items-center bg-gray-100 dark:bg-[#0d1a1a]">
        <p className="text-gray-500 text-lg">Selecione uma conversa para começar</p>
      </div>
    );
  }

  const isBotPaused = contact.botStatus === 'PAUSED';

  return (
    <div className="flex flex-col h-full bg-background-light dark:bg-background-dark w-full">
      <div className="p-4 border-b border-gray-200 dark:border-white/10 flex items-center justify-between bg-white dark:bg-background-dark h-[72px]">
        <div 
          className={`${isInfoOpen ? 'hidden' : 'flex'} items-center space-x-3 cursor-pointer overflow-hidden mr-4`} 
          onClick={onInfoClick}
        >
          <ProfilePicture src={contact.profilePic} name={contact.name} className="w-10 h-10 rounded-full object-cover flex-shrink-0" />
          <div className="min-w-0">
            <h2 className="font-semibold text-gray-800 dark:text-white truncate block">{contact.name}</h2>
            <p className="text-xs text-green-500 whitespace-nowrap">Online agora</p>
          </div>
        </div>
        <div className={`flex items-center space-x-2 text-gray-500 dark:text-slate-400 flex-shrink-0 ${isInfoOpen ? 'ml-auto' : ''}`}>
          <button onClick={handleToggleBotStatus} className={`p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors ${isBotPaused ? 'text-secondary' : 'text-orange-500'}`} title={isBotPaused ? 'Reativar bot' : 'Pausar bot'}>
            {isBotPaused ? <PlayCircle size={22} /> : <PauseCircle size={22} />}
          </button>
          <span className="h-6 w-px bg-gray-200 dark:bg-white/10 mx-1"></span>
          <button className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full hover:text-primary"><Phone size={20} /></button>
          <button className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full hover:text-primary"><Video size={20} /></button>
          <button onClick={onInfoClick} className={`p-2 rounded-full hover:text-primary ${isInfoOpen ? 'bg-primary/10 text-primary' : 'hover:bg-gray-100 dark:hover:bg-white/10'}`}>
            <Info size={20} />
          </button>
          <button className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full hover:text-primary"><MoreVertical size={20} /></button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, index) => (
          <MessageBubble key={msg.id || index} message={msg} />
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-3 border-t border-gray-200 dark:border-white/10 bg-white dark:bg-background-dark">
        <div className="flex items-center space-x-2">
          <button className="p-2 text-gray-500 dark:text-slate-400 hover:text-primary rounded-full hover:bg-gray-100 dark:hover:bg-white/5" disabled={!isBotPaused}><Plus /></button>
          <button className="p-2 text-gray-500 dark:text-slate-400 hover:text-primary rounded-full hover:bg-gray-100 dark:hover:bg-white/5 disabled:opacity-50" onClick={() => fileInputRef.current?.click()} disabled={!isBotPaused || isUploading || isRecording || !!recordedBlob}>
            {isUploading ? <Loader className="animate-spin" /> : <Paperclip />}
          </button>
          <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} />
          
          {isBotPaused && !isRecording && !recordedBlob && (
            <div className="flex-1">
              <textarea
                ref={textAreaRef}
                rows={1}
                placeholder={"Digite uma mensagem... (Ctrl+Enter para enviar)"}
                className="w-full bg-gray-100 dark:bg-white/10 dark:text-white border-transparent rounded-xl py-2 px-4 focus:outline-none focus:ring-2 focus:ring-primary disabled:cursor-not-allowed resize-none max-h-32"
                value={newMessage}
                onChange={(e) => { setNewMessage(e.target.value); e.target.style.height = 'auto'; e.target.style.height = `${e.target.scrollHeight}px`; }}
                onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); handleSendMessage(); } }}
              />
            </div>
          )}
          
          {isBotPaused && isRecording && (
            <div className="flex-1 flex items-center justify-between bg-red-100 dark:bg-red-900/50 text-red-500 px-4 py-2 rounded-xl">
              <div className="flex items-center space-x-2">
                <StopCircle size={20} className="animate-pulse" />
                <span className="font-mono text-sm">{formatTime(recordingTime)}</span>
                <span className="text-xs">GRAVANDO...</span>
              </div>
              <button onClick={stopRecording} className="text-white bg-red-600 p-1.5 rounded-full hover:bg-red-700 transition-colors"><StopCircle size={18} /></button>
            </div>
          )}

          {isBotPaused && recordedBlob && (
            <div className="flex-1 flex items-center space-x-3 bg-green-100 dark:bg-green-900/50 px-3 py-1 rounded-xl">
              <button onClick={cancelRecording} className="text-red-600 hover:text-red-800 p-1 rounded-full"><Trash2 size={20} /></button>
              <audio controls src={URL.createObjectURL(recordedBlob)} className="flex-1 h-10" />
              <span className="font-mono text-xs text-green-700 dark:text-green-300">{formatTime(recordingTime)}</span>
              <button onClick={sendRecordedAudio} disabled={isUploading} className="text-white bg-green-600 p-1.5 rounded-full hover:bg-green-700 transition-colors">
                {isUploading ? <Loader size={20} className="animate-spin"/> : <Send size={20} className="ml-0.5" />}
              </button>
            </div>
          )}
          
          {isBotPaused ? (
            newMessage.trim() !== '' || recordedBlob ? (
              <button onClick={recordedBlob ? sendRecordedAudio : handleSendMessage} disabled={isUploading} className="p-3 rounded-full transition-transform duration-150 active:scale-95 bg-green-500 text-white hover:bg-green-600 disabled:opacity-50">
                <Send size={25} className="ml-0.5" />
              </button>
            ) : (
              <button onClick={isRecording ? stopRecording : startRecording} disabled={isUploading} className={`p-3 rounded-full transition-transform duration-150 active:scale-95 ${isRecording ? 'bg-red-500 text-white' : 'bg-primary/20 text-primary hover:bg-primary/30'}`}>
                {isRecording ? <StopCircle size={25} /> : <Mic size={25} />}
              </button>
            )
          ) : (
            <button disabled className="p-3 rounded-full bg-gray-300 text-gray-500 disabled:cursor-not-allowed"><Send size={25} /></button>
          )}
        </div>
        {!isBotPaused && (
          <p className="text-xs text-center text-gray-500 dark:text-slate-400 mt-2">Clique no botão de pausa ⏸️ para assumir a conversa.</p>
        )}
      </div>
    </div>
  );
};