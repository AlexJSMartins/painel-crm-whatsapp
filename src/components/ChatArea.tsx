import React, { useState, useEffect, useRef } from 'react';
import type { Conversation, Message } from '../types';
import {
  Phone, Video, Info, MoreVertical, Plus, Paperclip, Send, FileText,
  PauseCircle, PlayCircle, Loader
} from 'react-feather';
import { ProfilePicture } from './ProfilePicture.tsx';

// API URL (do seu .env.development)
const API_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3000';

// ===================================================================
// SUB-COMPONENTE: MessageBubble (Corrigido)
// ===================================================================
interface MessageBubbleProps {
  message: Message; // 2. Tipo corrigido
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === 'USER';

  const renderContent = () => {
    switch (message.type) {
      case 'image':
        return (
          <a href={message.mediaUrl || undefined} target="_blank" rel="noopener noreferrer" className="block cursor-pointer">
            <img
              src={message.mediaUrl || undefined} // 3. Corrigido para 'null'
              alt="Imagem enviada"
              className="max-w-xs w-full h-auto rounded-lg object-cover"
            />
            {/* 4. Corrigido para 'body' */}
            {message.body && !message.body.startsWith('[Imagem') && (
              <p className="text-sm mt-1 px-1 whitespace-pre-wrap">{message.body}</p>
            )}
          </a>
        );
      case 'document':
        return (
          <a
            href={message.mediaUrl || undefined} // 3. Corrigido para 'null'
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center p-3 bg-slate-500/10 hover:bg-slate-500/20 rounded-lg transition-colors"
          >
            <FileText className="text-slate-600 mr-3 flex-shrink-0" size={32} />
            {/* 4. Corrigido para 'body' */}
            <span className="text-sm text-slate-800 font-medium break-all whitespace-pre-wrap">{message.body.replace(/\[|\]/g, '')}</span>
          </a>
        );
      case 'video':
        return (
          <video controls className="max-w-xs w-full rounded-lg" src={message.mediaUrl || undefined}>
            Seu navegador não suporta vídeos. <a href={message.mediaUrl || undefined}>Baixe aqui</a>.
          </video>
        );
      case 'audio':
        return (
          <audio controls className="w-72 max-w-full" src={message.mediaUrl || undefined}>
            Seu navegador não suporta áudio. <a href={message.mediaUrl || undefined}>Baixe aqui</a>.
          </audio>
        );
      default:
        // 4. Corrigido para 'body'
        return <p className="text-sm break-words p-2 whitespace-pre-wrap">{message.body}</p>;
    }
  };

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`message-bubble ${isUser ? 'user-message' : 'support-message'} 
                    ${message.type !== 'text' ? 'p-2' : 'px-2 py-1'}`}
      >
        {renderContent()}
        <span className={`text-xs ${isUser ? 'text-white/80' : 'text-gray-500'} block mt-1 text-right px-2 pb-1`}>
          {/* 5. Corrigido para 'Date' (remove .toDate()) */}
          {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) || ''}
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
}

export const ChatArea: React.FC<ChatAreaProps> = ({ contact, messages, onInfoClick }) => {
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
      
      // 2. 🔽🔽🔽 'onMessageSent()' REMOVIDO 🔽🔽🔽
      // O WebSocket no App.tsx cuidará disso.
      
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
        
        // 3. 🔽🔽🔽 'onMessageSent()' REMOVIDO 🔽🔽🔽
        // O WebSocket no App.tsx cuidará disso.
        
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
      
      // 4. 🔽🔽🔽 'onMessageSent()' REMOVIDO 🔽🔽🔽
      // O WebSocket no App.tsx cuidará disso.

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
    <div className="flex-1 flex flex-col bg-gray-100">
      {/* Header do Chat */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-white">
        <div className="flex items-center space-x-3 cursor-pointer" onClick={onInfoClick}>
          <ProfilePicture src={contact.profilePic} name={contact.name} className="w-10 h-10 rounded-full object-cover" />
          <div>
            <h2 className="font-semibold text-gray-800">{contact.name}</h2>
            <p className="text-xs text-green-500">Online agora</p>
          </div>
        </div>
        <div className="flex items-center space-x-2 text-gray-500">
          <button
            onClick={handleToggleBotStatus}
            className={`p-2 rounded-full hover:bg-gray-100 transition-colors ${isBotPaused ? 'text-secondary' : 'text-orange-500'}`}
            title={isBotPaused ? 'Reativar atendimento automático' : 'Pausar bot e assumir conversa'}
          >
            {isBotPaused ? <PlayCircle size={22} /> : <PauseCircle size={22} />}
          </button>
          <span className="h-6 w-px bg-gray-200 mx-1"></span>
          <button className="p-2 hover:bg-gray-100 rounded-full hover:text-primary"><Phone size={20} /></button>
          <button className="p-2 hover:bg-gray-100 rounded-full hover:text-primary"><Video size={20} /></button>
          <button onClick={onInfoClick} className="p-2 hover:bg-gray-100 rounded-full hover:text-primary"><Info size={20} /></button>
          <button className="p-2 hover:bg-gray-100 rounded-full hover:text-primary"><MoreVertical size={20} /></button>
        </div>
      </div>

      {/* Área de Mensagens */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, index) => (
          <MessageBubble key={index} message={msg} />
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input de Mensagem */}
      <div className="p-3 border-t border-gray-200 bg-white">
        <div className="flex items-center space-x-2">
          <button className="p-2 text-gray-500 hover:text-primary rounded-full hover:bg-gray-100"><Plus /></button>

          {/* ✅ BOTÃO DE ANEXO AGORA FUNCIONAL */}
          <button
            className="p-2 text-gray-500 hover:text-primary rounded-full hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={() => fileInputRef.current?.click()} // Aciona o input escondido
            disabled={!isBotPaused || isUploading}
            title="Anexar arquivo"
          >
            {isUploading ? <Loader className="animate-spin" /> : <Paperclip />}
          </button>
          {/* Input de arquivo escondido */}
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
              className="w-full bg-gray-100 border-transparent rounded-xl py-2 px-4 focus:outline-none focus:ring-2 focus:ring-primary disabled:cursor-not-allowed resize-none max-h-32"
              value={newMessage}
              onChange={(e) => {
                setNewMessage(e.target.value);
                e.target.style.height = 'auto';
                e.target.style.height = `${e.target.scrollHeight}px`;
              }}
              onKeyDown={(e) => {
                //Verifica por Ctrl+Enter (ou Cmd+Enter no Mac)
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && isBotPaused) {
                  e.preventDefault();// Previne a quebra de linha
                  handleSendMessage();
                }
                // Se for SÓ 'Enter' (sem Ctrl/Cmd), ele vai pular a linha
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
                  ? "text-green-500" // quando pausado → verde vivo
                  : "text-gray-400 opacity-50" // quando ativo → cinza opaco
              }
            />
          </button>

        </div>
        {!isBotPaused && (
          <p className="text-xs text-center text-gray-500 mt-2">
            Clique no botão de pausa ⏸️ para assumir a conversa e enviar mensagens.
          </p>
        )}
      </div>
    </div>
  );
};