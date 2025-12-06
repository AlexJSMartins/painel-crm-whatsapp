import React, { useState } from 'react';
import { X, Tag, Phone, Calendar, User, Plus, Trash2, Clock } from 'lucide-react';
import { ProfilePicture } from './ProfilePicture'; // Assumindo que existe, senão crie local ou importe de ChatArea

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

// URL da API (Mesma estratégia de fallback para evitar erros no preview)
const API_URL = import.meta.env.VITE_BACKEND_API_URL;

export const ContactInfoPanel: React.FC<ContactInfoPanelProps> = ({ contact, onClose }) => {
  const [newTag, setNewTag] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Estado local para atualizar as tags na tela sem precisar recarregar tudo
  // (Inicializa com as tags do contato ou array vazio)
  const [tags, setTags] = useState<string[]>(contact.tags || []);

  const handleUpdateTag = async (tag: string, action: 'add' | 'remove') => {
    if (!tag.trim()) return;
    
    setIsLoading(true);
    const token = localStorage.getItem('crm_token'); // <--- 1. PEGA O TOKEN

    try {
      const response = await fetch(`${API_URL}/bot-actions/${contact.id}/tags`, {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` // <--- 2. ENVIA O TOKEN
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
    <div className="w-80 border-l border-gray-200 dark:border-white/10 bg-white dark:bg-[#102222] flex flex-col h-full shadow-xl z-20 transition-all duration-300">
      
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-white/10 flex items-center justify-between bg-slate-50 dark:bg-white/5">
        <h2 className="font-bold text-slate-700 dark:text-white">Dados do Contato</h2>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 rounded-full hover:bg-slate-200 dark:hover:bg-white/10 transition-colors">
          <X size={20} />
        </button>
      </div>

      {/* Conteúdo Scrollável */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        
        {/* Perfil */}
        <div className="flex flex-col items-center text-center">
           {/* Usando uma versão simplificada da ProfilePicture se não tiver o componente importado */}
           <div className="w-24 h-24 rounded-full mb-3 border-4 border-slate-100 dark:border-white/5 overflow-hidden">
              {contact.profilePic ? (
                <img src={contact.profilePic} alt={contact.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-primary/10 flex items-center justify-center text-primary font-bold text-3xl">
                   {contact.name.charAt(0).toUpperCase()}
                </div>
              )}
           </div>
           <h3 className="text-xl font-bold text-slate-800 dark:text-white">{contact.name}</h3>
           <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{contact.waId}</p>
           
           <div className={`mt-3 px-3 py-1 rounded-full text-xs font-medium border ${
               contact.botStatus === 'ACTIVE' 
               ? 'bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800/50' 
               : 'bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-400 dark:border-orange-800/50'
           }`}>
               Bot: {contact.botStatus === 'ACTIVE' ? 'Ativo' : 'Pausado'}
           </div>
        </div>

        <hr className="border-slate-100 dark:border-white/5" />

        {/* Informações */}
        <div className="space-y-4">
            <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                <Phone size={16} className="text-slate-400" />
                <span>{contact.waId}</span>
            </div>
            {/* Exemplo de dados extras */}
            <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                <Calendar size={16} className="text-slate-400" />
                <span>Criado em: {new Date().toLocaleDateString()}</span> 
            </div>
             <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                <Clock size={16} className="text-slate-400" />
                <span>Última msg: {contact.lastMessageAt ? new Date(contact.lastMessageAt).toLocaleTimeString() : '-'}</span> 
            </div>
        </div>

        <hr className="border-slate-100 dark:border-white/5" />

        {/* Tags */}
        <div>
            <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-bold text-slate-700 dark:text-white flex items-center gap-2">
                    <Tag size={16} /> Tags
                </h4>
            </div>
            
            <div className="flex flex-wrap gap-2 mb-3">
                {tags.map((tag, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1 px-2 py-1 rounded bg-blue-50 text-blue-600 text-xs font-medium border border-blue-100 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800/50">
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
                {tags.length === 0 && <p className="text-xs text-slate-400 italic">Nenhuma tag adicionada.</p>}
            </div>

            <div className="flex gap-2">
                <input 
                    type="text" 
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    placeholder="Nova tag..."
                    className="flex-1 px-3 py-1.5 text-sm border border-slate-200 dark:border-white/10 rounded-lg bg-white dark:bg-black/20 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                    onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                    disabled={isLoading}
                />
                <button 
                    onClick={handleAddTag}
                    disabled={isLoading || !newTag.trim()}
                    className="p-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50 transition-colors"
                >
                    <Plus size={16} />
                </button>
            </div>
        </div>

      </div>
      
      {/* Footer Actions */}
      <div className="p-4 border-t border-slate-100 dark:border-white/5 bg-slate-50 dark:bg-white/5">
          <button className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors dark:bg-red-900/10 dark:border-red-900/30 dark:text-red-400 dark:hover:bg-red-900/20">
              <Trash2 size={16} /> Excluir Contato
          </button>
      </div>

    </div>
  );
};