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
    // 'h-full' garante que o container ocupe toda a altura disponível
    <div className="flex flex-col h-full bg-white dark:bg-background-dark">
      
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-white/10 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
            <MessageSquare className="text-white" />
          </div>
          <h1 className="text-xl font-bold text-gray-800 dark:text-white">Support Nexus</h1>
        </div>
        <div className="flex space-x-2 text-gray-500 dark:text-slate-400">
          <button className="p-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-full hover:text-primary"><Search size={20} /></button>
          <button className="p-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-full hover:text-primary"><MoreVertical size={20} /></button>
        </div>
      </div>
      
      {/* Filtros */}
      <div className="p-3 border-b border-gray-200 dark:border-white/10 flex space-x-2 bg-slate-100 dark:bg-white/5 overflow-x-auto flex-shrink-0 scrollbar-hide">
        {filters.map(filter => (
          <button
            key={filter}
            onClick={() => setActiveFilter(filter)}
            className={`px-3 py-1 rounded-full text-sm transition-colors whitespace-nowrap ${
              activeFilter === filter
                ? 'bg-primary text-white'
                : 'bg-white dark:bg-white/10 text-gray-700 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-white/20'
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      {/* Lista de Contatos (Área de Scroll) */}
      <div className="flex-1 overflow-y-auto">
        {contacts.map((contact) => (
          <div
            key={contact.id}
            className={`flex items-center p-3 border-b border-gray-200 dark:border-white/10 cursor-pointer transition-colors ${
              selectedContactId === contact.id 
              ? 'bg-primary/10 border-l-4 border-l-primary' 
              : 'hover:bg-gray-50 dark:hover:bg-white/5 border-l-4 border-l-transparent'
            }`}
            onClick={() => onContactSelect(contact.id)}
          >
            <div className="relative flex-shrink-0">
              <ProfilePicture src={contact.profilePic} name={contact.name} className="w-12 h-12 rounded-full object-cover" />
              {/* Indicador de Status (opcional) */}
              {/* <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-background-dark"></span> */}
            </div>
            
            <div className="ml-3 flex-1 min-w-0">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-gray-800 dark:text-white truncate">{contact.name}</h3>
                <span className="text-xs text-gray-500 dark:text-slate-400 flex-shrink-0 ml-2">
                  {contact.lastMessageAt?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) || ''}
                </span>
              </div>
              <div className="flex justify-between items-center mt-1">
                <p className="text-sm text-gray-600 dark:text-slate-400 truncate">{contact.lastMessage}</p>
                {contact.unread > 0 && (
                  <span className="min-w-[1.25rem] h-5 bg-primary rounded-full text-white text-xs flex items-center justify-center px-1 flex-shrink-0 ml-2">
                    {contact.unread}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};