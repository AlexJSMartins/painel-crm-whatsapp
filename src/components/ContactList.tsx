// src/components/ContactList.tsx
import React, { useState } from 'react';
import type { Conversation } from '../types';
import { MessageSquare, Search, MoreVertical } from 'lucide-react';
import { ProfilePicture } from './ProfilePicture';

interface ContactWithCount extends Conversation {
  _count?: {
    messages: number;
  };
}

interface ContactListProps {
  contacts: ContactWithCount[];
  selectedContactId: string | null;
  onContactSelect: (id: string) => void;
  onDeleteContact: (id: string) => void;
  onOpenDetails: (id: string) => void;
}

export const ContactList: React.FC<ContactListProps> = ({
  contacts,
  selectedContactId,
  onContactSelect,
  onDeleteContact,
  onOpenDetails
}) => {
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);

  const toggleMenu = (id: string, event: React.MouseEvent) => {
    event.stopPropagation();
    setMenuOpenId(menuOpenId === id ? null : id);
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-background-dark border-r">

      <div className="p-4 border-b flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
            <MessageSquare className="text-white" size={20} />
          </div>
          <h1 className="text-xl font-bold text-gray-800 dark:text-white">Chat</h1>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {contacts.map((contact) => {

         
          const unreadCount = contact._count?.messages || contact.unread || 0;
          

          return (
            <div
              key={contact.id}
              className={`relative flex items-center p-3 border-b cursor-pointer transition-colors ${
                selectedContactId === contact.id
                  ? 'bg-primary/10 border-l-4 border-l-primary'
                  : 'hover:bg-gray-50 dark:hover:bg-white/5 border-l-4 border-l-transparent'
              }`}
              onClick={() => onContactSelect(contact.id)}
            >
              <ProfilePicture
                src={contact.profilePic || undefined}
                name={contact.name}
                className="w-12 h-12 rounded-full object-cover"
              />

              <div className="ml-3 flex-1 min-w-0">
                <div className="flex justify-between items-center">

                  <h3 className={`font-semibold truncate ${selectedContactId === contact.id ? 'text-primary'
                    : 'text-gray-800 dark:text-white'}`}>
                    {contact.name}
                  </h3>

                  <div className="flex items-center gap-2">

                    {unreadCount > 0 && (
                      <span className="bg-green-500 text-white text-[10px] font-bold px-1.5 h-5 min-w-[1.25rem] flex items-center justify-center rounded-full shadow-sm">
                        {unreadCount > 99 ? '99+' : unreadCount}
                      </span>
                    )}

                    <button
                      className="p-1 rounded hover:bg-gray-200 dark:hover:bg-white/10"
                      onClick={(e) => toggleMenu(contact.id, e)}
                    >
                      <MoreVertical className='text-black dark:text-white' size={18} />
                    </button>
                  </div>
                </div>

                <p className="text-sm text-gray-600 dark:text-white truncate mt-1">
                  {contact.lastMessage || "Nova conversa"}
                </p>
              </div>

              {menuOpenId === contact.id && (
                <div
                  className="absolute right-4 top-10 bg-white dark:bg-gray-800 shadow-xl rounded-lg border w-40 z-20"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    className="w-full text-left px-4 py-3 hover:bg-gray-100 dark:hover:bg-white/10"
                    onClick={() => {
                      onOpenDetails(contact.id);
                      setMenuOpenId(null);
                    }}
                  >
                    Ver Detalhes
                  </button>

                  <button
                    className="w-full text-left px-4 py-3 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600"
                    onClick={() => {
                      onDeleteContact(contact.id);
                      setMenuOpenId(null);
                    }}
                  >
                    Excluir Conversa
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
export default ContactList;