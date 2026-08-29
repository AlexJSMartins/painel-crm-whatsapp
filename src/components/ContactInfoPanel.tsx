import React, { useState } from 'react';
import { X, Tag, Phone, Calendar, Plus, Trash2, Clock } from 'lucide-react';

// Definição de tipos (se não estiver importando de types.ts)
interface Conversation {
  id: string;
  name: string;
  profilePic?: string;
  waId: string;
  email?: string;
  tags?: string[];
  lastMessageAt?: string | Date;
  botStatus?: 'ACTIVE' | 'PAUSED';
}

interface ContactInfoPanelProps {
  contact: Conversation;
  onClose: () => void;
}

const API_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3000';

export const ContactInfoPanel: React.FC<ContactInfoPanelProps> = ({ contact, onClose }) => {
  const [newTag, setNewTag] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Estado local para atualizar as tags na tela sem precisar recarregar tudo
  const [tags, setTags] = useState<string[]>(contact.tags || []);

  const handleUpdateTag = async (tag: string, action: 'add' | 'remove') => {
    if (!tag.trim()) return;
    
    setIsLoading(true);
    const token = localStorage.getItem('crm_token'); 

    try {
      const response = await fetch(`${API_URL}/bot-actions/${contact.id}/tags`, {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ tag, action }),
      });

      if (!response.ok) throw new Error('Falha ao salvar a tag');

      // Atualiza o estado local visualmente
      if (action === 'add') {
        setTags(prev => [...prev, tag]);
        setNewTag('');
      } else {
        setTags(prev => prev.filter(t => t !== tag));
      }

    } catch (error) {
      console.error('Erro ao salvar tag', error);
      alert('Não foi possível salvar a tag.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddTag = () => {
    if (newTag.trim() === '' || tags.includes(newTag.trim())) {
      return;
    }
    handleUpdateTag(newTag.trim(), 'add');
  };

  const handleRemoveTag = (tag: string) => {
    handleUpdateTag(tag, 'remove');
  };

  return (
    // ALTERAÇÃO AQUI:
    // Mobile: fixed inset-0 z-50 (Cobre a tela toda)
    // Desktop (md): relative, w-80, removemos o mt-16 para ele se alinhar ao flex pai
    <div className="fixed inset-0 z-100 mt-16 bg-surface flex flex-col h-full shadow-xl transition-all duration-200 
                    md:relative md:inset-auto md:z-auto md:w-80 md:border-l md:border-border">
      
      {/* Header */}
      <div className="p-4 border-b border-border flex items-center justify-between bg-page shrink-0">
        <h2 className="font-bold text-text-primary">Dados do Contato</h2>
        <button onClick={onClose} className="text-text-secondary hover:text-text-primary p-1 rounded-full hover:bg-surface transition-colors">
          <X size={20} />
        </button>
      </div>

      {/* Conteúdo Scrollável */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-border">
        
        {/* Perfil */}
        <div className="flex flex-col items-center text-center">
           <div className="w-24 h-24 rounded-full mb-3 border-4 border-page overflow-hidden shadow-sm">
              {contact.profilePic ? (
                <img src={contact.profilePic} alt={contact.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-saas-blue/10 flex items-center justify-center text-saas-blue font-bold text-3xl">
                   {contact.name.charAt(0).toUpperCase()}
                </div>
              )}
           </div>
           <h3 className="text-xl font-bold text-text-primary">{contact.name}</h3>
           <p className="text-sm text-text-secondary mt-1 font-mono">{contact.waId}</p>
           
           <div className={`mt-3 px-3 py-1 rounded-full text-xs font-medium border ${
               contact.botStatus === 'ACTIVE' 
               ? 'bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800/50' 
               : 'bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-400 dark:border-orange-800/50'
           }`}>
               Bot: {contact.botStatus === 'ACTIVE' ? 'Ativo' : 'Pausado'}
           </div>
        </div>

        <hr className="border-border" />

        {/* Informações */}
        <div className="space-y-4">
            <div className="flex items-center gap-3 text-sm text-text-secondary">
                <Phone size={16} className="text-text-secondary opacity-70" />
                <span className="text-text-primary">{contact.waId}</span>
            </div>
            
            <div className="flex items-center gap-3 text-sm text-text-secondary">
                <Calendar size={16} className="text-text-secondary opacity-70" />
                <span className="text-text-primary">Criado em: {new Date().toLocaleDateString()}</span> 
            </div>
             <div className="flex items-center gap-3 text-sm text-text-secondary">
                <Clock size={16} className="text-text-secondary opacity-70" />
                <span className="text-text-primary">
                    Última msg: {contact.lastMessageAt ? new Date(contact.lastMessageAt).toLocaleTimeString() : '-'}
                </span> 
            </div>
        </div>

        <hr className="border-border" />

        {/* Tags */}
        <div>
            <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-bold text-text-primary flex items-center gap-2">
                    <Tag size={16} /> Tags
                </h4>
            </div>
            
            <div className="flex flex-wrap gap-2 mb-3">
                {tags.map((tag, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1 px-2 py-1 rounded bg-saas-blue/10 text-saas-blue text-xs font-medium border border-saas-blue/20">
                        {tag}
                        <button 
                            onClick={() => handleRemoveTag(tag)}
                            disabled={isLoading}
                            className="hover:text-red-500 transition-colors disabled:opacity-50"
                        >
                            <X size={12} />
                        </button>
                    </span>
                ))}
                {tags.length === 0 && <p className="text-xs text-text-secondary italic">Nenhuma tag adicionada.</p>}
            </div>

            <div className="flex gap-2">
                <input 
                    type="text" 
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    placeholder="Nova tag..."
                    className="flex-1 px-3 py-1.5 text-sm border border-border rounded-lg bg-input text-text-primary focus:outline-none focus:ring-1 focus:ring-saas-blue"
                    onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                    disabled={isLoading}
                />
                <button 
                    onClick={handleAddTag}
                    disabled={isLoading || !newTag.trim()}
                    className="p-2 bg-saas-blue text-white rounded-lg hover:bg-saas-blue/90 disabled:opacity-50 transition-colors"
                >
                    <Plus size={16} />
                </button>
            </div>
        </div>

      </div>
      
      {/* Footer Actions */}
      <div className="p-4 border-t border-border bg-page shrink-0">
          <button className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors dark:bg-red-900/10 dark:border-red-900/30 dark:text-red-400 dark:hover:bg-red-900/20">
              <Trash2 size={16} /> Excluir Contato
          </button>
      </div>

    </div>
  );
};