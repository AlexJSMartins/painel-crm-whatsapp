// src/components/ChatArea.tsx
import React, { useState, useEffect, useRef } from 'react';
import {
  Phone, Video, Info, MoreVertical, Plus, Paperclip, Send, FileText,
  PauseCircle, PlayCircle, Loader, Mic, StopCircle, Trash2, AlertTriangle
} from 'lucide-react';

// --- Tipos ---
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

const API_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3000';
const MEDIA_BASE_URL = import.meta.env.VITE_MEDIA_BASE_URL;

// ===================================================================
// UTILS
// ===================================================================
const getFullMediaUrl = (path: string | null | undefined) => {
  if (!path) return undefined;
  if (path.startsWith('http') || path.startsWith('blob:')) {
    return path;
  }
  const cleanPath = path.startsWith('/') ? path.substring(1) : path;
  return `${MEDIA_BASE_URL}/${cleanPath}`;
};

// ===================================================================
// SUB-COMPONENTE: MessageBubble
// ===================================================================
interface MessageBubbleProps {
  message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isMine = message.role === 'MODEL'; 
  const mediaUrl = getFullMediaUrl(message.mediaUrl);
  const [imgError, setImgError] = useState(false);

  const renderContent = () => {
    switch (message.type) {
      case 'image':
        return (
          <div className="flex flex-col">
            {imgError ? (
                <a href={mediaUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 rounded border border-red-100 dark:border-red-800">
                    <AlertTriangle size={20} className="text-red-500" />
                    <div className="flex flex-col">
                        <span className="text-xs text-red-500 font-bold">Erro ao carregar imagem</span>
                        <span className="text-xs underline text-blue-600 dark:text-blue-400">Abrir link</span>
                    </div>
                </a>
            ) : (
                <a href={mediaUrl} target="_blank" rel="noopener noreferrer" className="block cursor-pointer">
                    <img
                      src={mediaUrl} 
                      alt="Mídia"
                      className="max-w-sm w-full h-auto rounded-lg object-cover min-h-[100px] bg-black/10 dark:bg-white/5 mb-1"
                      onError={() => setImgError(true)}
                    />
                </a>
            )}
            {message.body && 
             !message.body.toLowerCase().includes('[image') && (
              <p className="text-sm mt-1 px-1 whitespace-pre-wrap">{message.body}</p>
            )}
          </div>
        );
      
      case 'document':
        return (
          <a
            href={mediaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center p-3 bg-black/5 dark:bg-white/10 rounded-lg hover:bg-black/10 transition-colors gap-3 min-w-[200px]"
          >
            <div className="bg-red-100 dark:bg-red-900/30 p-2 rounded text-red-500">
               <FileText size={24} />
            </div>
            <span className="text-sm font-medium break-all truncate">
              {message.body && !message.body.startsWith('[') ? message.body : 'Documento Anexo'}
            </span>
          </a>
        );
      
      case 'video':
        return (
          <div className="max-w-xs w-full">
            <video controls className="w-full rounded-lg bg-black" src={mediaUrl} />
             <a href={mediaUrl} target="_blank" rel="noreferrer" className="text-xs text-blue-500 underline mt-1 block">Abrir externo</a>
          </div>
        );
      
      case 'audio':
        return (
          <div className="flex items-center gap-2 min-w-[240px] pt-1">
            <audio controls preload="metadata" className="h-8 w-full" src={mediaUrl} />
          </div>
        );
      
      default:
        return <p className="text-[15px] leading-relaxed whitespace-pre-wrap">{message.body}</p>;
    }
  };

  return (
    <div className={`flex w-full mb-2 ${isMine ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`relative max-w-[85%] md:max-w-[65%] rounded-lg shadow-[0_1px_0.5px_rgba(0,0,0,0.13)] 
        ${isMine 
            ? 'bg-bubble-mine text-text-primary rounded-tr-none' 
            : 'bg-bubble-other text-text-primary rounded-tl-none'
        } 
        ${message.type !== 'text' ? 'p-1.5' : 'px-3 py-1.5'}`}
      >
        <div className={`absolute top-0 w-0 h-0 border-[6px] border-transparent 
          ${isMine 
            ? '-right-[6px] border-t-bubble-mine border-l-bubble-mine' 
            : '-left-[6px] border-t-bubble-other border-r-bubble-other'
          }`} 
        />

        {renderContent()}
        
        <div className="flex justify-end items-center gap-1 mt-1 select-none">
          <span className="text-[10px] text-text-secondary opacity-80">
            {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
          {isMine && (
             <span className="text-saas-blue text-[10px] font-bold">✓✓</span>
          )}
        </div>
      </div>
    </div>
  );
};

// ===================================================================
// COMPONENTE PRINCIPAL
// ===================================================================
interface ChatAreaProps {
  contact?: Conversation;
  messages: Message[]; 
  onInfoClick: () => void;
  isInfoOpen: boolean; 
  onBack: () => void;
}

export const ChatArea: React.FC<ChatAreaProps> = ({ contact, messages, onInfoClick, isInfoOpen }) => {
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

  useEffect(() => {
    if (contact && messages.length > 0) {
      const lastMsg = messages[messages.length - 1];
      if (lastMsg.role === 'USER') {
         const token = localStorage.getItem('crm_token');
         if (token) {
             fetch(`${API_URL}/bot-actions/${contact.id}/read`, { 
                 method: 'POST',
                 headers: { 
                     'Content-Type': 'application/json',
                     'Authorization': `Bearer ${token}`
                 }
             }).catch(err => console.error("Erro read receipt:", err));
         }
      }
    }
  }, [contact, messages]);
  
  useEffect(() => {
    if (isRecording) {
      timerIntervalRef.current = setInterval(() => setRecordingTime(prev => prev + 1), 1000);
    } else {
      clearInterval(timerIntervalRef.current);
    }
    return () => clearInterval(timerIntervalRef.current);
  }, [isRecording]);

  const sendMessageToBackend = async (payload: FormData | string, type: 'text' | 'media') => {
    if (!contact) return;
    const token = localStorage.getItem('crm_token');
    
    const url = type === 'text' 
        ? `${API_URL}/bot-actions/${contact.id}/message`
        : `${API_URL}/bot-actions/${contact.id}/media`;
    
    const headers: HeadersInit = { 'Authorization': `Bearer ${token}` };
    if (type === 'text') headers['Content-Type'] = 'application/json';

    const body = type === 'text' ? JSON.stringify({ text: payload }) : payload;

    const response = await fetch(url, { method: 'POST', headers, body: body as any });
    if (!response.ok) throw new Error('Falha no envio');
  };

  const handleSendMessage = async () => {
    if (newMessage.trim() === '') return;
    const text = newMessage;
    setNewMessage('');
    try {
      await sendMessageToBackend(text, 'text');
    } catch (error) {
      console.error(error);
      setNewMessage(text);
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    
    try {
        await sendMessageToBackend(formData, 'media');
    } catch (e) { alert('Erro ao enviar arquivo'); }
    finally { 
        setIsUploading(false); 
        if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const sendRecordedAudio = async () => {
    if (!recordedBlob) return;
    setIsUploading(true);
    const file = new File([recordedBlob], `audio-${Date.now()}.webm`, { type: recordedBlob.type });
    const formData = new FormData();
    formData.append('file', file);

    try {
        await sendMessageToBackend(formData, 'media');
        setRecordedBlob(null);
    } catch (e) { alert('Erro ao enviar áudio'); }
    finally { setIsUploading(false); }
  };

  const startRecording = async () => {
    if (!navigator.mediaDevices) return alert("Microfone não detectado");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];
      
      recorder.ondataavailable = (e) => { if (e.data.size > 0) audioChunksRef.current.push(e.data); };
      recorder.onstop = () => {
         setRecordedBlob(new Blob(audioChunksRef.current, { type: 'audio/webm' }));
         stream.getTracks().forEach(t => t.stop());
      };
      
      recorder.start();
      setIsRecording(true);
      setRecordingTime(0);
    } catch (err) { console.error(err); alert("Erro ao acessar microfone"); }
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

  const handleToggleBotStatus = async () => {
    if (!contact) return;
    const newStatus = contact.botStatus === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    if (!window.confirm(`Deseja ${newStatus === 'PAUSED' ? 'PAUSAR' : 'ATIVAR'} o robô?`)) return;
    
    const token = localStorage.getItem('crm_token');
    try {
        await fetch(`${API_URL}/bot-actions/${contact.id}/status`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ status: newStatus })
        });
    } catch (e) { console.error(e); }
  };

  if (!contact) return <div className="flex-1 flex justify-center items-center bg-page text-text-secondary">Selecione uma conversa</div>;

  const isBotPaused = contact.botStatus === 'PAUSED';
  const formatTime = (s: number) => `${Math.floor(s / 60).toString().padStart(2,'0')}:${(s % 60).toString().padStart(2,'0')}`;

  return (
    <div className="flex flex-col h-full bg-[#EFE7DD] dark:bg-[#0b141a] w-full relative">
      <div className="absolute inset-0 opacity-[0.06] dark:opacity-[0.04] pointer-events-none bg-[url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png')]"></div>

      {/* HEADER */}
      <div className="relative z-10 px-4 py-2 border-b border-border flex items-center justify-between bg-surface h-[64px] shadow-sm">
        <div className={`flex items-center space-x-3 cursor-pointer overflow-hidden mr-4 ${isInfoOpen ? 'opacity-0 pointer-events-none md:opacity-100 md:pointer-events-auto' : ''}`} onClick={onInfoClick}>
          <ProfilePicture src={contact.profilePic} name={contact.name} className="w-10 h-10 rounded-full object-cover" />
          <div className="min-w-0">
            <h2 className="font-semibold text-text-primary truncate">{contact.name}</h2>
            <div className="flex items-center gap-1.5 text-xs text-text-secondary">
               {isBotPaused ? (
                 <span className="text-orange-500 font-medium">Bot Pausado</span>
               ) : (
                 <>
                   <span className="text-saas-blue">Bot Ativo</span>
                   <span className="w-1.5 h-1.5 bg-saas-blue rounded-full animate-pulse"></span>
                 </>
               )}
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-2 text-text-secondary">
          <button onClick={handleToggleBotStatus} title={isBotPaused ? "Ativar Robô" : "Pausar Robô"} 
            className={`p-2 rounded-full transition-colors ${isBotPaused ? 'bg-orange-100 text-orange-600' : 'hover:bg-page'}`}>
            {isBotPaused ? <PlayCircle size={20} /> : <PauseCircle size={20} />}
          </button>
          <div className="h-6 w-px bg-border mx-1 hidden sm:block"></div>
          <button className="p-2 hover:bg-page rounded-full hidden sm:block"><Phone size={20} /></button>
          <button className="p-2 hover:bg-page rounded-full hidden sm:block"><Video size={20} /></button>
          <button onClick={onInfoClick} className={`p-2 hover:bg-page rounded-full transition-colors ${isInfoOpen ? 'text-saas-blue bg-saas-blue/10' : ''}`}>
            <Info size={20} />
          </button>
          <button className="p-2 hover:bg-page rounded-full"><MoreVertical size={20} /></button>
        </div>
      </div>

      {/* MENSAGENS */}
      <div className="flex-1 overflow-y-auto p-4 relative z-10 space-y-2 scrollbar-thin scrollbar-thumb-black/20 dark:scrollbar-thumb-white/20">
        {messages.map((msg, index) => (
          <MessageBubble key={msg.id || index} message={msg} />
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* INPUT AREA */}
      <div className="p-2 bg-surface border-t border-border relative z-10">
        {!isBotPaused && (
           <div className="flex justify-center mb-2">
             <div className="bg-yellow-100 text-yellow-800 text-xs px-3 py-1 rounded-full shadow-sm flex items-center gap-2 border border-yellow-200">
               <Info size={12} />
               <span>O Robô está respondendo. Pause para digitar.</span>
             </div>
           </div>
        )}

        <div className="flex items-end gap-2 max-w-screen-xl mx-auto">
          <div className="flex pb-2 gap-1">
             <button className="p-2 text-text-secondary hover:text-saas-blue transition-colors" disabled={!isBotPaused}>
               <Plus size={24} />
             </button>
             <button 
                onClick={() => fileInputRef.current?.click()} 
                disabled={!isBotPaused || isUploading}
                className="p-2 text-text-secondary hover:text-saas-blue transition-colors disabled:opacity-50"
             >
                <Paperclip size={24} />
             </button>
             <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} />
          </div>

          <div className="flex-1 bg-input rounded-xl border border-transparent focus-within:border-border transition-colors min-h-[48px] flex items-center px-4 py-1">
             {isRecording ? (
               <div className="flex-1 flex items-center justify-between text-red-500">
                  <div className="flex items-center gap-3">
                    <span className="animate-pulse"><Mic size={20} /></span>
                    <span className="font-mono text-lg font-medium text-text-primary">{formatTime(recordingTime)}</span>
                  </div>
                  <button onClick={cancelRecording} className="text-text-secondary hover:text-red-500 font-medium text-sm">Cancelar</button>
               </div>
             ) : recordedBlob ? (
               <div className="flex-1 flex items-center gap-3 py-1">
                  <button onClick={() => setRecordedBlob(null)} className="p-1 hover:bg-red-100 text-red-500 rounded-full"><Trash2 size={18}/></button>
                  <audio controls src={URL.createObjectURL(recordedBlob)} className="h-8 flex-1" />
               </div>
             ) : (
               <textarea
                 ref={textAreaRef}
                 rows={1}
                 placeholder={isBotPaused ? "Digite uma mensagem" : "Bot ativo..."}
                 disabled={!isBotPaused}
                 value={newMessage}
                 onChange={(e) => {
                    setNewMessage(e.target.value);
                    e.target.style.height = 'auto';
                    e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
                 }}
                 onKeyDown={(e) => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); } }}
                 className="w-full bg-transparent border-none focus:ring-0 text-text-primary placeholder-text-secondary/50 resize-none py-3 max-h-[120px] text-[15px]"
               />
             )}
          </div>

          <div className="pb-1">
             {newMessage.trim() || recordedBlob ? (
                <button 
                  onClick={recordedBlob ? sendRecordedAudio : handleSendMessage} 
                  disabled={isUploading}
                  className="p-3 bg-saas-blue text-white rounded-full shadow-md hover:bg-saas-blue/90 transition-transform active:scale-95 flex items-center justify-center"
                >
                  {isUploading ? <Loader size={20} className="animate-spin" /> : <Send size={20} className="ml-0.5" />}
                </button>
             ) : (
                <button 
                  onClick={isRecording ? stopRecording : startRecording} 
                  disabled={!isBotPaused}
                  className={`p-3 rounded-full shadow-md transition-all flex items-center justify-center ${
                     isRecording 
                       ? 'bg-red-500 text-white animate-pulse' 
                       : 'bg-saas-blue text-white hover:bg-saas-blue/90 disabled:bg-gray-300 disabled:text-gray-500'
                  }`}
                >
                  {isRecording ? <StopCircle size={20} /> : <Mic size={20} />}
                </button>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};