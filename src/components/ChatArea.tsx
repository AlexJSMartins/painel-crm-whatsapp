import React, { useState, useEffect, useRef } from 'react';
import type { Conversation, HistoryPart } from '../types';
import {
  Phone, Video, Info, MoreVertical, Plus, Paperclip, Send, FileText,
  PauseCircle, PlayCircle, Loader
} from 'react-feather';
import { ProfilePicture } from './ProfilePicture';

// ===================================================================
// SUB-COMPONENTE: MessageBubble (sem alterações, está perfeito)
// ===================================================================
interface MessageBubbleProps {
  message: HistoryPart & { role: 'user' | 'model'; timestamp: any };
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';

  const renderContent = () => {
    switch (message.type) {
      case 'image':
        return (
          <a href={message.mediaUrl} target="_blank" rel="noopener noreferrer" className="block cursor-pointer">
            <img
              src={message.mediaUrl}
              alt="Imagem enviada"
              className="max-w-xs w-full h-auto rounded-lg object-cover"
            />
            {message.text && !message.text.startsWith('[Imagem') && (
              <p className="text-sm mt-1 px-1">{message.text}</p>
            )}
          </a>
        );

      case 'document':
        return (
          <a
            href={message.mediaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center p-3 bg-slate-500/10 hover:bg-slate-500/20 rounded-lg transition-colors"
          >
            <FileText className="text-slate-600 mr-3 flex-shrink-0" size={32} />
            <span className="text-sm text-slate-800 font-medium break-all">{message.text.replace(/\[|\]/g, '')}</span>
          </a>
        );

      case 'video':
        return (
          <video controls className="max-w-xs w-full rounded-lg" src={message.mediaUrl}>
            Seu navegador não suporta vídeos. <a href={message.mediaUrl}>Baixe aqui</a>.
          </video>
        );
      case 'audio':
        return (
          <audio controls className="w-full" src={message.mediaUrl}>
            Seu navegador não suporta áudio. <a href={message.mediaUrl}>Baixe aqui</a>.
          </audio>
        );

      default:
        return <p className="text-sm break-words p-2">{message.text}</p>;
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
          {message.timestamp?.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) || ''}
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
  messages: Array<HistoryPart & { role: 'user' | 'model'; timestamp: any }>;
  onInfoClick: () => void;
}

export const ChatArea: React.FC<ChatAreaProps> = ({ contact, messages, onInfoClick }) => {
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async () => {

    if (newMessage.trim() === '' || !contact) return;
    const textToSend = newMessage;
    setNewMessage('');
    try {
      const apiUrl = import.meta.env.VITE_BACKEND_API_URL;
      const response = await fetch(`${apiUrl}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to: contact.id, text: textToSend }),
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

    // Exibe o alerta de confirmação
    if (window.confirm(confirmationMessage)) {
      const newStatus = isPausing ? 'PAUSED' : 'ACTIVE';
      try {
        const apiUrl = import.meta.env.VITE_BACKEND_API_URL;
        await fetch(`${apiUrl}/conversation/${contact.id}/status`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: newStatus }),
        });
      } catch (error) {
        console.error("Erro ao alternar status do bot:", error);
      }
    }
  };

  // ✅ NOVA FUNÇÃO: Lida com a seleção e envio do arquivo
  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !contact) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('to', contact.id);

    try {
      const apiUrl = import.meta.env.VITE_BACKEND_API_URL;
      const response = await fetch(`${apiUrl}/media`, {
        method: 'POST',
        body: formData, // Envia como FormData, não precisa de headers de 'Content-Type'
      });

      if (!response.ok) {
        throw new Error('Falha no upload do arquivo. O servidor respondeu com erro.');
      }

      console.log('Arquivo enviado com sucesso!');

    } catch (error) {
      console.error("Erro ao fazer upload do arquivo:", error);
      alert('Ocorreu um erro ao enviar o anexo. Tente novamente.');
    } finally {
      setIsUploading(false); // Garante que o estado de loading seja desativado
      if (fileInputRef.current) {
        fileInputRef.current.value = ""; // Limpa o input para permitir o upload do mesmo arquivo novamente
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
          <ProfilePicture userId={contact.id} className="w-10 h-10 rounded-full object-cover" />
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
            <input
              type="text"
              placeholder={isBotPaused ? "Digite uma mensagem..." : "Bot ativo. Pause para enviar mensagens."}
              className="w-full bg-gray-100 border-transparent rounded-full py-2 px-4 focus:outline-none focus:ring-2 focus:ring-primary disabled:cursor-not-allowed"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={(e) => {
                // ✅ Garante que o 'Enter' só envie se o bot estiver pausado
                if (e.key === 'Enter' && isBotPaused) {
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