// src/components/ContactList.tsx (VERSÃO CORRIGIDA E FINAL)

import React, { useState } from 'react';
import type { Conversation } from '../types';
import { MessageSquare, Search, MoreVertical } from 'react-feather';

import { ProfilePicture } from './ProfilePicture';

interface ContactListProps {
  contacts: Conversation[];
  selectedContactId: string | null;
  onContactSelect: (id: string) => void;
}

export const ContactList: React.FC<ContactListProps> = ({ contacts, selectedContactId, onContactSelect }) => {
  const [activeFilter, setActiveFilter] = useState('Todos');
  const filters = ['Todos', 'Abertos', 'Resolvidos', 'Prioridade'];

  return (
    // Contêiner principal da Sidebar (sem alterações)
    <div className="w-96 border-r border-gray-200 bg-white flex flex-col flex-shrink-0">
      {/* Header e Filtros (sem alterações) */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-white">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
            <MessageSquare className="text-white" />
          </div>
          <h1 className="text-xl font-bold text-gray-800">Support Nexus</h1>
        </div>
        <div className="flex space-x-2 text-gray-500">
          <button className="p-2 hover:bg-gray-100 rounded-full hover:text-primary"><Search size={20} /></button>
          <button className="p-2 hover:bg-gray-100 rounded-full hover:text-primary"><MoreVertical size={20} /></button>
        </div>
      </div>
      <div className="p-3 border-b border-gray-200 flex space-x-2 bg-sky-700">
        {filters.map(filter => (
          <button
            key={filter}
            onClick={() => setActiveFilter(filter)}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              activeFilter === filter
                ? 'bg-primary text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      {/* Lista de Contatos */}
      <div className="flex-1 overflow-y-auto">
        {contacts.map((contact) => (
          // Contêiner de cada item de contato
          <div
            key={contact.id}
            className={`flex items-center p-3 border-b border-gray-200 cursor-pointer transition-colors ${selectedContactId === contact.id ? 'active-contact' : 'hover:bg-gray-50'}`}
            onClick={() => onContactSelect(contact.id)}
          >
            {/* Foto e Status */}
            <div className="relative flex-shrink-0">
              <ProfilePicture src={contact.profilePic} name={contact.name} className="w-12 h-12 rounded-full object-cover" />
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></span>
            </div>

            {/* ✅ AQUI ESTÁ A MUDANÇA PRINCIPAL! */}
            {/* Adicionamos 'min-w-0' para permitir que este contêiner encolha e o texto seja truncado */}
            <div className="ml-3 flex-1 min-w-0">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-gray-800 truncate">{contact.name}</h3>
                <span className="text-xs text-gray-500 flex-shrink-0 ml-2">
                  {contact.lastMessageAt?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) || ''}
                </span>
              </div>
              <div className="flex justify-between items-center mt-1">
                <p className="text-sm text-gray-600 truncate">{contact.lastMessage}</p>
                {contact.unread > 0 && (
                  <span className="w-5 h-5 bg-primary rounded-full text-white text-xs flex items-center justify-center flex-shrink-0 ml-2">{contact.unread}</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};