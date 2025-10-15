// src/components/ChatArea.tsx

import React, { useState, useEffect, useRef } from 'react';
import type { Conversation } from '../types';
import { Phone, Video, Info, MoreVertical, Plus, Paperclip, Send } from 'react-feather';

import { ProfilePicture } from './ProfilePicture';

interface ChatAreaProps {
  contact?: Conversation;
  onInfoClick: () => void;
  messages: Array<{
    text: string;
    role: 'user' | 'model';
    timestamp: any;
  }>;
}

export const ChatArea: React.FC<ChatAreaProps> = ({ contact, messages, onInfoClick }) => {
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Efeito para rolar para a última mensagem
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);


  if (!contact) {
    return (
      <div className="flex-1 flex justify-center items-center bg-gray-100">
        <p className="text-gray-500 text-lg">Selecione uma conversa para começar</p>
      </div>
    );
  }

  const handleSendMessage = () => {
    if (newMessage.trim() === '') return;
    console.log('Enviando mensagem:', newMessage);
    // Aqui virá a lógica para enviar a mensagem para o Firebase/backend
    setNewMessage('');
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Header do Chat */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-white">
        <div className="flex items-center space-x-3" onClick={onInfoClick}>
          <ProfilePicture userId={contact.id} className="w-10 h-10 rounded-full object-cover" />
          <div>
            <h2 className="font-semibold text-gray-800">{contact.name}</h2>
            <p className="text-xs text-green-500">Online agora</p>
          </div>
        </div>
        <div className="flex space-x-2 text-gray-500">
          <button className="p-2 hover:bg-gray-100 rounded-full hover:text-primary"><Phone size={20} /></button>
          <button className="p-2 hover:bg-gray-100 rounded-full hover:text-primary"><Video size={20} /></button>
          <button  onClick={onInfoClick} className="p-2 hover:bg-gray-100 rounded-full hover:text-primary"><Info size={20} /></button>
          <button className="p-2 hover:bg-gray-100 rounded-full hover:text-primary"><MoreVertical size={20} /></button>
        </div>
      </div>

      {/* Mensagens */}
      <div className="flex-1 overflow-y-auto p-4 bg-gray-100 space-y-4">
        {messages.map((msg, index) => (
          <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`message-bubble px-4 py-2 ${msg.role === 'user' ? 'user-message' : 'support-message'}`}>
              <p className="text-sm">{msg.text}</p>
              <span className={`text-xs ${msg.role === 'user' ? 'text-white/80' : 'text-gray-500'} block mt-1 text-right`}>
                {msg.timestamp?.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) || ''}
              </span>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} /> {/* Âncora para auto-scroll */}
      </div>
      
      {/* Input de Mensagem */}
      <div className="p-3 border-t border-gray-200 bg-white">
        <div className="flex items-center space-x-2">
          <button className="p-2 text-gray-500 hover:text-primary rounded-full hover:bg-gray-100"><Plus /></button>
          <button className="p-2 text-gray-500 hover:text-primary rounded-full hover:bg-gray-100"><Paperclip /></button>
          <div className="flex-1">
            <input
              type="text"
              placeholder="Digite uma mensagem..."
              className="w-full bg-gray-100 border-transparent rounded-full py-2 px-4 focus:outline-none focus:ring-2 focus:ring-primary"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            />
          </div>
          <button
            className="p-3 text-white bg-primary rounded-full hover:bg-opacity-90 transition-transform duration-150 active:scale-95"
            onClick={handleSendMessage}
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};