// src/components/ContactList.tsx
import React, { useState } from 'react';
import type { Conversation } from '../types';
import { 
  MessageSquarePlus, 
  MoreVertical, 
  Search, 
  Filter, 
  Mic,          // Áudio
  Image as ImageIcon, // Imagem
  Video,        // Vídeo
  FileText} from 'lucide-react';
import { ProfilePicture } from './ProfilePicture';

interface ContactWithCount extends Conversation {
  _count?: {
    messages: number;
  };
  lastMessageAt?: string | Date;
  lastMessage?: string;
  lastMessageType?: 'text' | 'image' | 'video' | 'audio' | 'document'; // Adicionei para tipagem futura
  unread?: number;
}

interface ContactListProps {
  contacts: ContactWithCount[];
  selectedContactId: string | null;
  onContactSelect: (id: string) => void;
  onDeleteContact: (id: string) => void;
  onOpenDetails: (id: string) => void;
}

// --- 1. COMPONENTE DE PREVIEW DA MENSAGEM ---
const LastMessagePreview = ({ message, type }: { message: string; type?: string }) => {
  const lowerMsg = message?.toLowerCase() || '';
  
  // Melhorei a detecção para pegar os termos que o seu backend envia
  const isAudio = type === 'audio' || lowerMsg.includes('audio') || lowerMsg.includes('áudio');
  const isImage = type === 'image' || lowerMsg.includes('image') || lowerMsg.includes('imagem') || lowerMsg.includes('foto');
  const isVideo = type === 'video' || lowerMsg.includes('video') || lowerMsg.includes('vídeo');
  const isDoc   = type === 'document' || lowerMsg.includes('document') || lowerMsg.includes('arquivo') || lowerMsg.includes('pdf');

  if (isAudio) {
    return (
      <div className="flex items-center gap-1 text-text-secondary">
        <Mic size={14} className="text-text-secondary shrink-0" />
        <span className="text-sm">Áudio</span>
      </div>
    );
  }

  if (isImage) {
    return (
      <div className="flex items-center gap-1 text-text-secondary">
        <ImageIcon size={14} className="text-text-secondary shrink-0" />
        <span className="text-sm">Foto</span>
      </div>
    );
  }

  if (isVideo) {
    return (
      <div className="flex items-center gap-1 text-text-secondary">
        <Video size={14} className="text-text-secondary shrink-0" />
        <span className="text-sm">Vídeo</span>
      </div>
    );
  }

  if (isDoc) {
    return (
      <div className="flex items-center gap-1 text-text-secondary">
        <FileText size={14} className="text-text-secondary shrink-0" />
        <span className="text-sm">Documento</span>
      </div>
    );
  }

  return (
    <p className="text-sm text-text-secondary truncate pr-2">
      {message || "Nova conversa"}
    </p>
  );
};

// Função auxiliar para data
const formatTime = (dateString?: string | Date) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const now = new Date();
  const isToday = date.getDate() === now.getDate() && date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  const isYesterday = new Date(now.setDate(now.getDate() - 1)).getDate() === date.getDate();

  if (isToday) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } else if (isYesterday) {
    return 'Ontem';
  } else {
    return date.toLocaleDateString([], { day: '2-digit', month: '2-digit', year: '2-digit' });
  }
};

export const ContactList: React.FC<ContactListProps> = ({
  contacts,
  selectedContactId,
  onContactSelect,
  onDeleteContact,
  onOpenDetails
}) => {
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const toggleMenu = (id: string, event: React.MouseEvent) => {
    event.stopPropagation();
    setMenuOpenId(menuOpenId === id ? null : id);
  };

  const filteredContacts = contacts.filter(contact => 
    contact.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    contact.waId?.includes(searchTerm)
  );

  return (
    <div className="flex flex-col h-full bg-surface border-r border-border">

      {/* HEADER */}
      <div className="px-4 py-3 bg-surface border-b border-border flex items-center justify-between h-[64px] shrink-0">
        <h1 className="text-xl font-bold text-text-primary tracking-tight">Conversas</h1>
        <div className="flex items-center gap-2 text-text-secondary">
          <button className="p-2 hover:bg-page rounded-full transition-colors" title="Nova Conversa">
            <MessageSquarePlus size={20} />
          </button>
          <button className="p-2 hover:bg-page rounded-full transition-colors" title="Mais opções">
            <MoreVertical size={20} />
          </button>
        </div>
      </div>

      {/* SEARCH BAR */}
      <div className="p-3 border-b border-border bg-surface shrink-0">
        <div className="relative flex items-center bg-input rounded-lg border border-transparent focus-within:border-saas-blue/50 transition-all">
          <div className="pl-3 pr-2 text-text-secondary">
             <Search size={18} />
          </div>
          <input 
            type="text" 
            placeholder="Pesquisar..." 
            className="w-full bg-transparent py-2 pr-4 text-sm text-text-primary placeholder-text-secondary/60 focus:outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button className="pr-3 pl-2 text-text-secondary hover:text-saas-blue">
             <Filter size={16} />
          </button>
        </div>
      </div>

      {/* LISTA */}
      <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-border">
        {filteredContacts.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-text-secondary p-6 text-center">
                <span className="opacity-50 mb-2"><Search size={48} strokeWidth={1} /></span>
                <p>Nenhuma conversa encontrada.</p>
            </div>
        ) : (
            filteredContacts.map((contact) => {
            const unreadCount = contact._count?.messages || contact.unread || 0;
            const isSelected = selectedContactId === contact.id;

            return (
                <div
                key={contact.id}
                className={`group relative flex items-center px-3 py-3 cursor-pointer transition-colors border-b border-border/50
                    ${isSelected 
                        ? 'bg-page' 
                        : 'bg-surface hover:bg-page' 
                    }`}
                onClick={() => onContactSelect(contact.id)}
                >
                <div className="relative shrink-0">
                    <ProfilePicture
                    src={contact.profilePic || undefined}
                    name={contact.name}
                    className="w-12 h-12 rounded-full object-cover border border-border"
                    />
                </div>

                <div className="ml-3 flex-1 min-w-0 flex flex-col justify-center">
                    <div className="flex justify-between items-baseline mb-0.5">
                        <h3 className="text-base font-medium truncate text-text-primary">
                            {contact.name || contact.waId}
                        </h3>
                        <span className={`text-[11px] shrink-0 ${unreadCount > 0 ? 'text-[#25D366] font-bold' : 'text-text-secondary'}`}>
                            {formatTime(contact.lastMessageAt)}
                        </span>
                    </div>

                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-1 overflow-hidden h-5">
                            {/* --- AQUI ESTÁ A MÁGICA: Componente de Preview --- */}
                            <LastMessagePreview 
                                message={contact.lastMessage || ""} 
                                type={contact.lastMessageType} 
                            />
                        </div>

                        {/* Badge e Menu */}
                        <div className="flex items-center gap-1 shrink-0 ml-2">
                            {unreadCount > 0 && (
                            <span className="bg-[#25D366] text-white text-[10px] font-bold px-1.5 h-5 min-w-[1.25rem] flex items-center justify-center rounded-full shadow-sm">
                                {unreadCount > 99 ? '99+' : unreadCount}
                            </span>
                            )}
                            
                            <button
                            className={`p-1 rounded text-text-secondary hover:bg-surface hover:text-text-primary transition-all
                                ${menuOpenId === contact.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 lg:opacity-0 lg:group-hover:opacity-100'}`}
                            onClick={(e) => toggleMenu(contact.id, e)}
                            >
                            <MoreVertical size={16} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* DROPDOWN MENU */}
                {menuOpenId === contact.id && (
                    <div
                    className="absolute right-8 top-10 bg-surface shadow-xl rounded-lg border border-border w-44 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-100"
                    onClick={(e) => e.stopPropagation()}
                    >
                    <button
                        className="w-full text-left px-4 py-2.5 text-sm text-text-primary hover:bg-page transition-colors"
                        onClick={() => {
                        onOpenDetails(contact.id);
                        setMenuOpenId(null);
                        }}
                    >
                        Dados do contato
                    </button>
                    <div className="h-px bg-border my-1"></div>
                    <button
                        className="w-full text-left px-4 py-2.5 text-sm hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 transition-colors"
                        onClick={() => {
                        onDeleteContact(contact.id);
                        setMenuOpenId(null);
                        }}
                    >
                        Excluir conversa
                    </button>
                    </div>
                )}
                
                {menuOpenId === contact.id && (
                    <div 
                        className="fixed inset-0 z-40 cursor-default" 
                        onClick={(e) => { e.stopPropagation(); setMenuOpenId(null); }}
                    />
                )}
                </div>
            );
            })
        )}
      </div>
    </div>
  );
};

export default ContactList;