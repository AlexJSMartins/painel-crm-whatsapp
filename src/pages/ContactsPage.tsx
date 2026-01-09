// src/pages/ContactsPage.tsx
import React, { useState, useEffect } from 'react';
import {
  Edit, Trash, Plus, X, Save, Users, Search, Filter, MessageCircle
} from 'lucide-react';
import { ProfilePicture } from '../components/ProfilePicture';

import { useNavigate } from 'react-router-dom';

// Use a URL do seu ambiente
const API_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3000';

interface Contact {
  id: string;
  waId: string;
  name: string | null;
  profilePic: string | null;
  status: string;
  botStatus: 'ACTIVE' | 'PAUSED';
  tags: string[];
  tenantId: string;
  lastMessageAt: string;
}

export const ContactsPage: React.FC = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Estado do Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Formulário
  const [formData, setFormData] = useState({
    name: '',
    waId: '',
    tenantId: '', // Temporário até termos auth real
    tags: '', // String separada por vírgula
  });

  const navigate = useNavigate();

  // --- AÇÕES DE API ---

  const fetchContacts = async () => {
    setIsLoading(true);

    // 1. Pega o token do armazenamento local
    const token = localStorage.getItem('crm_token');

    // 2. Se não houver token, para a execução (ou redireciona para login)
    if (!token) {
      console.error("Token JWT não encontrado. Redirecionando.");
      setIsLoading(false);
      // Opcional: Redirecionar se o token sumir
      // window.location.href = '/login'; 
      return;
    }

    try {
      // No futuro, filtrar por tenantId do usuário logado
      // Por enquanto, pegamos todos (ou você pode filtrar no backend)
      const response = await fetch(`${API_URL}/bot-actions/contacts`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      // 4. Tratamento de erro 401 (Token inválido ou expirado)
      if (response.status === 401) {
        console.error("Sessão expirada. Faça login novamente.");
        // Força logout e limpa o token quebrado
        localStorage.removeItem('crm_token');
        localStorage.removeItem('crm_user');
        // window.location.href = '/login'; 
        return;
      }
      if (response.ok) {
        const data = await response.json();
        setContacts(data);
      } else {
        // Trata outros erros HTTP (404, 500, etc.)
        const errorText = await response.text();
        throw new Error(`Falha na requisição: ${response.status} ${errorText}`);
      }
    } catch (error) {
      console.error("Erro ao buscar contatos:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Tem certeza que deseja excluir este contato? O histórico de conversas será perdido.")) return;
    try {
      const response = await fetch(`${API_URL}/contact/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        const message = errorData?.message || "Erro ao excluir contato.";

        // Verifica nossa mensagem personalizada
        if (message.includes("possui mensagens")) {
          alert("Não é possível excluir: este contato possui mensagens.");
          return;
        }

        alert(message);
        return;
      }

      fetchContacts();

    } catch (error) {
      alert("Erro ao excluir contato. Tente novamente.");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        name: formData.name,
        waId: formData.waId,
        tenantId: formData.tenantId,

      };

      const url = editingId ? `${API_URL}/contact/${editingId}` : `${API_URL}/contact`;
      const method = editingId ? 'PATCH' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        const message = errorData?.message || "Erro desconhecido ao salvar contato.";
        alert(message);
        return;
      }

      // Se tiver tags para salvar e for edição, podemos chamar o endpoint de tags
      if (editingId && formData.tags) {
        // Lógica extra para salvar tags poderia vir aqui
      }

      setIsModalOpen(false);
      fetchContacts();
      resetForm();

    } catch (error) {
      console.error(error);
      alert("Erro ao salvar contato. Verifique o ID do Tenant.");
    }
  };

  const handleStartChat = (contactId: string) => {
    // Navega para a página de conversas passando o estado 'selectedContactId'
    // O ChatPage precisará ler esse estado para abrir a conversa automaticamente
    navigate('/chat', { state: { selectedContactId: contactId } });
  };

  // --- AUXILIARES ---

  const openNewModal = () => {
    resetForm();
    setEditingId(null);
    setIsModalOpen(true);
  };

  const openEditModal = (contact: Contact) => {
    setEditingId(contact.id);
    setFormData({
      name: contact.name || '',
      waId: contact.waId,
      tenantId: contact.tenantId,
      tags: contact.tags.join(', '),
    });
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      waId: '',
      tenantId: '',
      tags: '',
    });
  };

  // Filtragem local simples
  const filteredContacts = contacts.filter(c =>
  (c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.waId.includes(searchTerm))
  );

  useEffect(() => {
    fetchContacts();
  }, []);

  return (
    <div className="p-6 lg:p-10 h-full overflow-y-auto bg-gray-50 dark:bg-background-dark text-slate-800 dark:text-white">

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2 text-slate-900 dark:text-slate-100">
            <Users className="text-primary" /> Contatos
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Gerencie sua base de clientes e leads do WhatsApp.</p>
        </div>
        <button
          onClick={openNewModal}
          className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg transition-colors shadow-md active:scale-95"
        >
          <Plus size={20} />
          Novo Contato
        </button>
      </div>

      {/* Barra de Ferramentas */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6  ">
        <div className="relative flex-1 ">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input
            type="text"
            placeholder="Buscar por nome ou telefone..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-background-dark focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-background-dark border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
          <Filter size={18} className="text-slate-500" />
          <span className="text-sm font-medium">Filtros</span>
        </button>
      </div>

      {/* Tabela de Contatos */}
      <div className="bg-white dark:bg-background-dark border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse ">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700 text-xs uppercase text-slate-500 dark:text-slate-400 font-semibold tracking-wide">
                <th className="px-6 py-4">Contato</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Tags</th>
                <th className="px-6 py-4">Última Interação</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">Carregando contatos...</td>
                </tr>
              ) : filteredContacts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">Nenhum contato encontrado.</td>
                </tr>
              ) : (
                filteredContacts.map((contact) => (
                  <tr key={contact.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <ProfilePicture src={contact.profilePic} name={contact.name || contact.waId} className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-600" />
                        <div>
                          <p className="font-medium text-slate-900 dark:text-white">{contact.name || 'Sem nome'}</p>
                          <p className="text-sm text-slate-500 font-mono">{contact.waId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${contact.botStatus === 'ACTIVE'
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                        : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                        }`}>
                        {contact.botStatus === 'ACTIVE' ? 'Bot Ativo' : 'Pausado'}
                      </span>
                      {/* Analizar depois se deixa ou nao essa informação */}
                      <div className="text-xs text-slate-400 mt-1 capitalize">{contact.status.replace('_', ' ').toLowerCase()}</div> 
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {contact.tags.length > 0 ? contact.tags.slice(0, 2).map(tag => (
                          <span key={tag} className="px-2 py-1 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs rounded">
                            {tag}
                          </span>
                        )) : <span className="text-slate-400 text-xs italic">Sem tags</span>}
                        {contact.tags.length > 2 && (
                          <span className="px-2 py-1 bg-slate-100 dark:bg-slate-700 text-slate-500 text-xs rounded">+{contact.tags.length - 2}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">
                      {new Date(contact.lastMessageAt).toLocaleDateString()} <br />
                      <span className="text-xs opacity-70">{new Date(contact.lastMessageAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </td>
                    <td className="px-6 py-4 text-right ">
                      <div className="flex justify-end gap-2 opacity-70 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleStartChat(contact.id)}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                          title="Ver Conversa"
                        >
                          <MessageCircle size={18} />
                        </button>
                        <button onClick={() => openEditModal(contact)} className="p-2 text-slate-400 hover:text-primary hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors" title="Editar">
                          <Edit size={18} />
                        </button>
                        <button onClick={() => handleDelete(contact.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors" title="Excluir">
                          <Trash size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Paginação (Visual) */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <span className="text-sm text-slate-500">Mostrando {filteredContacts.length} resultados</span>
          <div className="flex gap-2">
            <button className="px-3 py-1 text-sm border border-slate-200 dark:border-slate-700 rounded hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50" disabled>Anterior</button>
            <button className="px-3 py-1 text-sm border border-slate-200 dark:border-slate-700 rounded hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50" disabled>Próxima</button>
          </div>
        </div>
      </div>

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-background-dark w-full max-w-md rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">

            <div className="p-5 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-background-dark/50">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white">{editingId ? 'Editar Contato' : 'Novo Contato'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">

              <div>
                <label className="block text-sm font-medium mb-1.5 text-slate-700 dark:text-slate-300">Nome do Contato</label>
                <input
                  type="text"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-background-dark px-3 py-2 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none transition-all"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ex: João Silva"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5 text-slate-700 dark:text-slate-300">WhatsApp ID (Número)</label>
                <input
                  type="text"
                  required
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-background-dark px-3 py-2 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none font-mono"
                  value={formData.waId}
                  onChange={e => setFormData({ ...formData, waId: e.target.value })}
                  placeholder="Ex: 5511999998888"
                  disabled={!!editingId} // Não permite mudar o ID na edição
                />
                {editingId && <p className="text-xs text-slate-400 mt-1">O número não pode ser alterado.</p>}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5 text-slate-700 dark:text-slate-300">Tags (separadas por vírgula)</label>
                <input
                  type="text"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-background-dark px-3 py-2 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none"
                  value={formData.tags}
                  onChange={e => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="cliente, vip, novo"
                />
              </div>

              {/* Campo Temporário de Tenant ID */}
              <div className="pt-2">
                <label className="block text-xs font-mono mb-1 text-amber-600 dark:text-amber-500">Tenant ID (Debug)</label>
                <input
                  type="text"
                  required
                  className="w-full rounded border border-amber-200 bg-amber-50 dark:bg-amber-900/10 dark:border-amber-900/30 px-2 py-1 text-xs font-mono text-slate-600 dark:text-slate-400 focus:outline-none"
                  value={formData.tenantId}
                  onChange={e => setFormData({ ...formData, tenantId: e.target.value })}
                  placeholder="UUID do Tenant"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors font-medium text-sm"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white hover:bg-primary-dark transition-all shadow-lg shadow-primary/20 font-medium text-sm"
                >
                  <Save size={16} />
                  Salvar Contato
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};