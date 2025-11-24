// src/components/ContactInfoPanel.tsx
import React, { useState } from 'react';
import type { Conversation } from '../types';
import { X, Phone, Mail, Tag, PlusCircle } from 'react-feather';
import { ProfilePicture } from './ProfilePicture';

// API URL (do seu .env.development)
const API_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3000';

interface ContactInfoPanelProps {
  contact: Conversation;
  onClose: () => void;
}

export const ContactInfoPanel: React.FC<ContactInfoPanelProps> = ({ contact, onClose }) => {
  const [newTag, setNewTag] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Função genérica para chamar o backend
  const handleUpdateTag = async (tag: string, action: 'add' | 'remove') => {
    setIsLoading(true);
    try {
      // 1. 🔽🔽🔽 ROTA CORRIGIDA 🔽🔽🔽
      const response = await fetch(`${API_URL}/bot-actions/${contact.id}/tags`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tag, action }),
      });
      if (!response.ok) throw new Error('Falha ao salvar a tag');
      if (action === 'add') setNewTag('');
    } catch (error) {
      console.error('Erro ao salvar tag', error);
      alert('Não foi possível salvar a tag.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddTag = () => {
    if (newTag.trim() === '' || (contact.tags && contact.tags.includes(newTag.trim()))) {
      setNewTag('');
      return;
    }
    handleUpdateTag(newTag.trim(), 'add');
  };

  const handleRemoveTag = (tag: string) => {
    handleUpdateTag(tag, 'remove');
  };

 return (
    // 🔽🔽🔽 ESTILOS RESPONSIVOS FUNDAMENTAIS 🔽🔽🔽
    <div className={`
      /* Mobile: Fixo, cobre tela inteira, z-index alto */
      fixed inset-0 z-50 w-full h-full
      
      /* Desktop (md): Estático (ocupa espaço no flex), largura fixa, borda à esquerda */
      md:static md:w-80 lg:w-96 md:h-full md:border-l md:border-gray-200 md:dark:border-white/10
      
      bg-white dark:bg-background-dark flex flex-col transition-all duration-300 shadow-2xl md:shadow-none
    `}>
      
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-white/10 flex items-center justify-between flex-shrink-0">
        <h2 className="font-semibold text-lg text-gray-800 dark:text-white">Dados do contato</h2>
        <button onClick={onClose} className="text-gray-500 dark:text-slate-400 hover:text-primary p-1 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
          <X size={24} />
        </button>
      </div>

      {/* Conteúdo com Scroll */}
      <div className="flex-1 overflow-y-auto">
        {/* Profile Info */}
        <div className="p-6 flex flex-col items-center border-b border-gray-200 dark:border-white/10">
          <ProfilePicture src={contact.profilePic} name={contact.name} className="w-24 h-24 rounded-full object-cover mb-4 border-4 border-gray-50 dark:border-white/5 shadow-sm" />
          <h3 className="font-semibold text-xl text-gray-900 dark:text-white text-center break-all px-4">{contact.name}</h3>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Visto recentemente</p>
        </div>

        {/* Details */}
        <div className="p-6 space-y-8">
          {/* Info Section */}
          <div>
            <h4 className="text-xs text-gray-400 dark:text-slate-500 font-bold uppercase mb-3 tracking-wider">Informações</h4>
            <div className="space-y-4">
              <div className="flex items-center group">
                <div className="w-10 flex justify-center"><Phone size={18} className="text-gray-400 dark:text-slate-500 group-hover:text-primary transition-colors" /></div>
                <span className="text-sm text-gray-700 dark:text-slate-300 font-medium select-all">{contact.waId}</span>
              </div>
              <div className="flex items-center group">
                <div className="w-10 flex justify-center"><Mail size={18} className="text-gray-400 dark:text-slate-500 group-hover:text-primary transition-colors" /></div>
                <span className="text-sm text-gray-400 dark:text-slate-500 italic">Nenhum e-mail</span>
              </div>
            </div>
          </div>
          
          {/* Tags Section */}
          <div>
            <h4 className="text-xs text-gray-400 dark:text-slate-500 font-bold uppercase mb-3 tracking-wider">Tags</h4>
            <div className="flex flex-wrap gap-2 mb-4">
              {contact.tags?.map((tag) => (
                <span key={tag} className="flex items-center bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-300 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-blue-100 dark:border-blue-800/30">
                  {tag}
                  <button 
                    onClick={() => handleRemoveTag(tag)} 
                    className="ml-2 text-blue-400 hover:text-blue-600 dark:hover:text-blue-200 focus:outline-none"
                    disabled={isLoading}
                  >
                    <X size={14} />
                  </button>
                </span>
              ))}
              {(!contact.tags || contact.tags.length === 0) && (
                <span className="text-sm text-gray-400 dark:text-slate-500 italic pl-1">Sem tags</span>
              )}
            </div>
            
            <div className="flex gap-2">
              <input 
                type="text" 
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                placeholder="Nova tag..."
                className="flex-1 min-w-0 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-md py-2 px-3 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-shadow"
                disabled={isLoading}
                onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
              />
              <button 
                onClick={handleAddTag}
                className="p-2 bg-primary hover:bg-primary/90 text-white rounded-md disabled:opacity-50 transition-colors shadow-sm active:scale-95"
                disabled={isLoading || !newTag.trim()}
              >
                <PlusCircle size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};