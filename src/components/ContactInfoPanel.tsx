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
    <div className="w-96 border-l border-gray-200 bg-white flex flex-col transition-all duration-300">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 flex items-center space-x-4">
        <button onClick={onClose} className="text-gray-500 hover:text-primary">
          <X size={20} />
        </button>
        <h2 className="font-semibold text-lg text-gray-800">Dados do contato</h2>
      </div>

      {/* Profile Info */}
      <div className="p-6 flex flex-col items-center border-b border-gray-200">
        {/* 2. 🔽🔽🔽 PROPS CORRIGIDAS 🔽🔽🔽 */}
        <ProfilePicture src={contact.profilePic} name={contact.name} className="w-24 h-24 rounded-full object-cover mb-4" />
        <h3 className="font-semibold text-xl text-gray-900">{contact.name}</h3>
        <p className="text-sm text-gray-500 mt-1">Visto por último hoje às 10:55</p>
      </div>

      {/* Details */}
      <div className="p-6 space-y-6 flex-1 overflow-y-auto">
        <div>
          <h4 className="text-xs text-gray-400 font-bold uppercase mb-2">Informações</h4>
          <div className="space-y-3">
            <div className="flex items-center">
              <Phone size={16} className="text-gray-400 mr-3" />
              {/* 3. 🔽🔽🔽 CAMPO CORRIGIDO (usa 'waId') 🔽🔽🔽 */}
              <span className="text-sm text-gray-700">{contact.waId}</span>
            </div>
            <div className="flex items-center">
              <Mail size={16} className="text-gray-400 mr-3" />
              <span className="text-sm text-gray-400 italic">Nenhum e-mail adicionado</span>
            </div>
          </div>
        </div>
        
        {/* 4. 🔽🔽🔽 SEÇÃO DE TAGS (Lógica adicionada) 🔽🔽🔽 */}
        <div>
          <h4 className="text-xs text-gray-400 font-bold uppercase mb-3">Tags</h4>
          <div className="flex flex-wrap gap-2 mb-3">
            {contact.tags?.map((tag) => (
              <span key={tag} className="flex items-center bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-1 rounded-full">
                {tag}
                <button 
                  onClick={() => handleRemoveTag(tag)} 
                  className="ml-1.5 text-blue-600 hover:text-blue-900"
                  disabled={isLoading}
                  title="Remover tag"
                >
                  <X size={14} />
                </button>
              </span>
            ))}
            {(!contact.tags || contact.tags.length === 0) && (
              <span className="text-sm text-gray-400 italic">Nenhuma tag adicionada.</span>
            )}
          </div>
          <div className="flex space-x-2">
            <input 
              type="text" 
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              placeholder="Adicionar tag..."
              className="flex-1 w-full border border-gray-300 rounded-md py-1 px-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              disabled={isLoading}
              onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
            />
            <button 
              onClick={handleAddTag}
              className="p-2 text-white bg-primary rounded-md hover:bg-opacity-90 disabled:bg-gray-300"
              disabled={isLoading}
              title="Adicionar tag"
            >
              <PlusCircle size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};