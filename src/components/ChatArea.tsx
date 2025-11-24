// src/components/ChatArea.tsx
import React, { useState, useEffect, useRef } from 'react';
import type { Conversation, Message } from '../types';
import {
  Phone, Video, Info, MoreVertical, Plus, Paperclip, Send, FileText,
  PauseCircle, PlayCircle, Loader, ArrowLeft
} from 'react-feather';
import { ProfilePicture } from './ProfilePicture.tsx';

// API URL (do seu .env.development)
const API_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3000';
const MEDIA_BASE_URL = 'https://portfolioalex.com.br/boot-vendas/';

// ===================================================================
// FUNÇÃO DE TRATAMENTO DE URL (A SOLUÇÃO ESTÁ AQUI)
// ===================================================================
const getFullMediaUrl = (path: string | null | undefined) => {
  if (!path) return undefined;
  
  // 1. Se já for um link completo (ex: link antigo ou link temporário do Meta)
  if (path.startsWith('http') || path.startsWith('blob:')) {
    return path;
  }

  // 2. Limpa a barra inicial se houver (ex: "/imagem.png" vira "imagem.png")
  const cleanPath = path.startsWith('/') ? path.substring(1) : path;
  
  // 3. Monta a URL apontando para a HostGator e não para o localhost
  return `${MEDIA_BASE_URL}/${cleanPath}`;
};

// ===================================================================
// SUB-COMPONENTE: MessageBubble (Corrigido)
// ===================================================================
interface MessageBubbleProps {
  message: Message; // 2. Tipo corrigido
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === 'USER';

  // Gera a URL correta usando a base da HostGator
  const mediaUrl = getFullMediaUrl(message.mediaUrl);

const renderContent = () => {
    switch (message.type) {
      case 'image':
        return (
          <a href={mediaUrl} target="_blank" rel="noopener noreferrer" className="block cursor-pointer">
            <img
              src={mediaUrl} 
              alt="Mídia"
              className="max-w-xs w-full h-auto rounded-lg object-cover min-h-[100px] bg-slate-200"
              onError={(e) => {
                 // Ajuda visual caso a imagem não carregue
                 e.currentTarget.style.display = 'none';
                 e.currentTarget.parentElement!.innerHTML = `<div class="p-2 text-red-500 text-xs border border-red-200 rounded">Erro ao carregar img</div>`;
              }}
            />
            {message.body && !message.body.startsWith('[Imagem') && (
              <p className="text-sm mt-1 px-1 whitespace-pre-wrap">{message.body}</p>
            )}
          </a>
        );
      case 'document':
        return (
          <a
            href={mediaUrl}
            target="_blank"
            rel="noopener noreferrer" // Importante para download seguro
            className="flex items-center p-3 bg-slate-500/10 hover:bg-slate-500/20 rounded-lg transition-colors"
          >
            <FileText className="text-slate-600 mr-3 flex-shrink-0" size={32} />
            <span className="text-sm text-slate-800 font-medium break-all whitespace-pre-wrap">
              {message.body ? message.body.replace(/\[|\]/g, '') : 'Visualizar Documento'}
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
             {/* Adicionado preload="metadata" para tentar carregar o cabeçalho do audio antes */}
            <audio controls preload="metadata" className="w-full h-10" src={mediaUrl}>
              Seu navegador não suporta áudio.
            </audio>
            {/* Link de backup caso o player falhe devido a CORS ou formato */}
            <a href={mediaUrl} target="_blank" rel="noreferrer" className="text-[10px] text-gray-400 mt-1 ml-1 hover:text-blue-500">
              Não tocou? Clique aqui.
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
// COMPONENTE PRINCIPAL: ChatArea (com todas as funcionalidades)
// ===================================================================
interface ChatAreaProps {
  contact?: Conversation;
  messages: Message[]; // 6. Tipo corrigido
  onInfoClick: () => void;
  onBack: () => void;
}

export const ChatArea: React.FC<ChatAreaProps> = ({ contact, messages, onInfoClick, onBack }) => {
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const prevMessagesCount = useRef<number>(messages.length);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    // (A lógica de notificação foi movida para o App.tsx)
    prevMessagesCount.current = messages.length;
  }, [messages]);

  const handleSendMessage = async () => {
    if (newMessage.trim() === '' || !contact) return;
    const textToSend = newMessage;
    setNewMessage('');
    try {
      const response = await fetch(`${API_URL}/bot-actions/${contact.id}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: textToSend }),
      });
      if (!response.ok) throw new Error('Falha ao enviar a mensagem do servidor');
      
      
      
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
      setNewMessage(textToSend);
    }
  };

  const handleToggleBotStatus = async () => {
    if (!contact) return;
    
    const isPausing = contact.botStatus !== 'PAUSED';
    const confirmationMessage = isPausing
      ? "Tem certeza que deseja pausar o bot para esta conversa e assumir o controle manual?"
      : "Tem certeza que deseja reativar o bot? Ele voltará a responder automaticamente.";

    if (window.confirm(confirmationMessage)) {
      const newStatus = isPausing ? 'PAUSED' : 'ACTIVE';
      try {
        await fetch(`${API_URL}/bot-actions/${contact.id}/status`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: newStatus }),
        });
        
        
        
      } catch (error) {
        console.error("Erro ao alternar status do bot:", error);
      }
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !contact) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(`${API_URL}/bot-actions/${contact.id}/media`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Falha no upload do arquivo.');
      }
      
      

    } catch (error) {
      console.error("Erro ao fazer upload do arquivo:", error);
      alert('Ocorreu um erro ao enviar o anexo. Tente novamente.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  if (!contact) {
    return (
      <div className="flex-1 flex justify-center items-center bg-gray-100">
        <p className="text-gray-500 text-lg">Selecione uma conversa para começar</p>
      </div>
    );
  }

  // A lógica agora considera que o bot está ATIVO por padrão se o status for indefinido
  const isBotPaused = contact.botStatus === 'PAUSED';

  return (
    <div className="flex flex-col h-full bg-background-light dark:bg-background-dark w-full">
      {/* Header do Chat */}
      <div className="p-4 border-b border-gray-200 dark:border-white/10 flex items-center justify-between bg-white dark:bg-background-dark">
        <div className="flex items-center space-x-3 cursor-pointer" onClick={onInfoClick}>
          <ProfilePicture src={contact.profilePic} name={contact.name} className="w-10 h-10 rounded-full object-cover" />
          <div>
            <h2 className="font-semibold text-gray-800 dark:text-white">{contact.name}</h2>
            <p className="text-xs text-green-500">Online agora</p>
          </div>
        </div>
        <div className="flex items-center space-x-2 text-gray-500 dark:text-slate-400">
          <button
            onClick={handleToggleBotStatus}
            className={`p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 transition-colors ${isBotPaused ? 'text-secondary' : 'text-orange-500'}`}
            title={isBotPaused ? 'Reativar atendimento automático' : 'Pausar bot e assumir conversa'}
          >
            {isBotPaused ? <PlayCircle size={22} /> : <PauseCircle size={22} />}
          </button>
          <span className="h-6 w-px bg-gray-200 dark:bg-white/10 mx-1"></span>
          <button className="p-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-full hover:text-primary"><Phone size={20} /></button>
          <button className="p-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-full hover:text-primary"><Video size={20} /></button>
          <button onClick={onInfoClick} className="p-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-full hover:text-primary"><Info size={20} /></button>
          <button className="p-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-full hover:text-primary"><MoreVertical size={20} /></button>
        </div>
      </div>

      {/* Área de Mensagens */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, index) => (
          <MessageBubble key={msg.id || index} message={msg} />
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input de Mensagem */}
      <div className="p-3 border-t border-gray-200 dark:border-white/10 bg-white dark:bg-background-dark">
        <div className="flex items-center space-x-2">
          <button className="p-2 text-gray-500 dark:text-slate-400 hover:text-primary rounded-full hover:bg-gray-100 dark:hover:bg-white/5"><Plus /></button>

          <button
            className="p-2 text-gray-500 dark:text-slate-400 hover:text-primary rounded-full hover:bg-gray-100 dark:hover:bg-white/5 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={() => fileInputRef.current?.click()}
            disabled={!isBotPaused || isUploading}
            title="Anexar arquivo"
          >
            {isUploading ? <Loader className="animate-spin" /> : <Paperclip />}
          </button>
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            onChange={handleFileChange}
          />
          <div className="flex-1">
            <textarea
              ref={textAreaRef}
              rows={1}
              placeholder={isBotPaused ? "Digite uma mensagem... (Ctrl+Enter para enviar)" : "Bot ativo. Pause para enviar mensagens."}
              className="w-full bg-gray-100 dark:bg-white/10 dark:text-white border-transparent rounded-xl py-2 px-4 focus:outline-none focus:ring-2 focus:ring-primary disabled:cursor-not-allowed resize-none max-h-32"
              value={newMessage}
              onChange={(e) => {
                setNewMessage(e.target.value);
                e.target.style.height = 'auto';
                e.target.style.height = `${e.target.scrollHeight}px`;
              }}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && isBotPaused) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              disabled={!isBotPaused || isUploading}
            />
          </div>
          <button
            onClick={handleSendMessage}
            disabled={!isBotPaused || isUploading}
            className="p-3 rounded-full transition-transform duration-150 active:scale-95 disabled:cursor-not-allowed"
          >
            <Send
              size={25}
              className={
                isBotPaused
                  ? "text-green-500"
                  : "text-gray-400 opacity-50"
              }
            />
          </button>
        </div>
        {!isBotPaused && (
          <p className="text-xs text-center text-gray-500 dark:text-slate-400 mt-2">
            Clique no botão de pausa ⏸️ para assumir a conversa e enviar mensagens.
          </p>
        )}
      </div>
    </div>
  );
};