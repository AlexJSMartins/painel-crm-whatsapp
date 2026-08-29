import React, { useState, useEffect } from 'react';
import {
  Edit, Trash, Plus, X, Save, Users, Search, Filter, MessageCircle, AlertCircle, Building2
} from 'lucide-react';
import { ProfilePicture } from '../components/ProfilePicture';
import { useNavigate } from 'react-router-dom';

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

// 

// Interface for Tenant (Add this)
interface Tenant {
  id: string;
  name: string;
}

export const ContactsPage: React.FC = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // New State for Tenant
  const [tenant, setTenant] = useState<Tenant[]>([]);

  // Estado do Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Formulário (Updated with tenantId)
  const [formData, setFormData] = useState({
    name: '',
    waId: '',
    tags: '', // String separada por vírgula
    tenantId: '', // <--- New field
  });

  const navigate = useNavigate();

  // --- AÇÕES DE API ---

  // New function to fetch tenant
  const fetchTenant = async () => {
    const token = localStorage.getItem('crm_token');
    if (!token) return;

    try {
      // CORREÇÃO 1: A URL correta é '/tenant' (baseado no seu SettingsPage) e não '/tenants'
      // Se o seu backend usa '/bot-actions/payment-status' para pegar o tenant do usuário, use aquela.
      // Mas seguindo o seu exemplo, vamos usar '/tenant':
      const response = await fetch(`${API_URL}/tenant`, { 
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        
        // Garante que seja um array
        const tenantsList = Array.isArray(data) ? data : [data]; 
        setTenant(tenantsList);

        // MELHORIA DE UX: Se só tiver 1 tenant, seleciona automaticamente
        if (tenantsList.length === 1) {
            setFormData(prev => ({ ...prev, tenantId: tenantsList[0].id }));
        }
      } else {
        console.error("Erro ao buscar tenants: ", response.status);
      }
    } catch (error) {
      console.error("Erro de conexão ao buscar tenants:", error);
    }
  };

  const fetchContacts = async () => {
    setIsLoading(true);
    const token = localStorage.getItem('crm_token');

    if (!token) {
      console.error("Token não encontrado.");
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_URL}/bot-actions/contacts`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.status === 401) {
        // Token expirado
        localStorage.removeItem('crm_token');
        navigate('/login');
        return;
      }

      if (response.ok) {
        const data = await response.json();
        setContacts(data);
      } else {
        throw new Error('Falha ao buscar contatos');
      }
    } catch (error) {
      console.error("Erro ao buscar contatos:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Tem certeza que deseja excluir? O histórico será perdido.")) return;
    
    const token = localStorage.getItem('crm_token');
    try {
      const response = await fetch(`${API_URL}/contact/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        const message = errorData?.message || "Erro ao excluir contato.";
        alert(message);
        return;
      }

      fetchContacts();

    } catch (error) {
      alert("Erro ao excluir contato.");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('crm_token');
    
    try {
      const payload = {
        name: formData.name,
        waId: formData.waId,
        tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
        tenantId: formData.tenantId // <--- Include tenantId in payload
      };

      const url = editingId ? `${API_URL}/contact/${editingId}` : `${API_URL}/contact`;
      const method = editingId ? 'PATCH' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        alert(errorData?.message || "Erro ao salvar contato.");
        return;
      }

      setIsModalOpen(false);
      fetchContacts();
      resetForm();

    } catch (error) {
      console.error(error);
      alert("Erro de conexão ao salvar.");
    }
  };

  const handleStartChat = (contactId: string) => {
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
      tags: contact.tags.join(', '),
      tenantId: contact.tenantId || '', // Set tenantId for editing
    });
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      waId: '',
      tags: '',
      tenantId: '',
    });
  };

  const filteredContacts = contacts.filter(c =>
    (c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
     c.waId.includes(searchTerm))
  );

  useEffect(() => {
    fetchContacts();
    fetchTenant(); // Carrega os tenants ao montar o componente
  }, []);

  return (
    <div className="p-6 lg:p-10 h-full overflow-y-auto bg-page text-text-primary transition-colors duration-200">

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black flex items-center gap-2 text-text-primary tracking-tight">
            Contatos
          </h1>
          <p className="text-text-secondary mt-1">Gerencie sua base de clientes e leads.</p>
        </div>
        <button
          onClick={openNewModal}
          className="flex items-center gap-2 bg-saas-blue hover:btn-primary btn-primary px-5 py-2.5 rounded-xl transition-all shadow-lg shadow-saas-blue/20 active:scale-95 font-medium"
        >
          <Plus size={20} />
          Novo Contato
        </button>
      </div>

      {/* Barra de Ferramentas */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" size={20} />
          <input
            type="text"
            placeholder="Buscar por nome ou telefone..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-input text-text-primary focus:ring-2 focus:ring-saas-blue/50 outline-none transition-all placeholder-text-secondary/50"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 bg-surface border border-border rounded-xl hover:bg-page transition-colors text-text-secondary hover:text-text-primary">
          <Filter size={18} />
          <span className="text-sm font-medium">Filtros</span>
        </button>
      </div>

      {/* Tabela de Contatos */}
      <div className="bg-surface border border-border rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-page border-b border-border text-xs uppercase text-text-secondary font-semibold tracking-wider">
                <th className="px-6 py-4">Contato</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Tags</th>
                <th className="px-6 py-4">Última Interação</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-text-secondary animate-pulse">
                    Carregando contatos...
                  </td>
                </tr>
              ) : filteredContacts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-text-secondary flex flex-col items-center justify-center">
                    <Users size={48} strokeWidth={1} className="mb-2 opacity-20" />
                    <p>Nenhum contato encontrado.</p>
                  </td>
                </tr>
              ) : (
                filteredContacts.map((contact) => (
                  <tr key={contact.id} className="hover:bg-page transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <ProfilePicture src={contact.profilePic} name={contact.name || contact.waId} className="w-10 h-10 rounded-full object-cover border border-border" />
                        <div>
                          <p className="font-medium text-text-primary text-sm">{contact.name || 'Sem nome'}</p>
                          <p className="text-xs text-text-secondary font-mono">{contact.waId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold w-fit border ${contact.botStatus === 'ACTIVE'
                            ? 'bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800/50'
                            : 'bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-400 dark:border-orange-800/50'
                            }`}>
                            {contact.botStatus === 'ACTIVE' ? 'BOT ATIVO' : 'PAUSADO'}
                          </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {contact.tags.length > 0 ? contact.tags.slice(0, 2).map((tag, idx) => (
                          <span key={idx} className="px-2 py-0.5 bg-saas-blue/10 text-saas-blue text-[10px] font-medium rounded border border-saas-blue/20">
                            {tag}
                          </span>
                        )) : <span className="text-text-secondary text-xs italic opacity-50">-</span>}
                        {contact.tags.length > 2 && (
                          <span className="px-2 py-0.5 bg-page text-text-secondary text-[10px] rounded border border-border">+{contact.tags.length - 2}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-text-secondary">
                      {contact.lastMessageAt ? new Date(contact.lastMessageAt).toLocaleDateString() : '-'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleStartChat(contact.id)}
                          className="p-2 text-text-secondary hover:text-saas-blue hover:bg-saas-blue/10 rounded-lg transition-colors"
                          title="Conversar"
                        >
                          <MessageCircle size={18} />
                        </button>
                        <button onClick={() => openEditModal(contact)} className="p-2 text-text-secondary hover:text-text-primary hover:bg-page rounded-lg transition-colors" title="Editar">
                          <Edit size={18} />
                        </button>
                        <button onClick={() => handleDelete(contact.id)} className="p-2 text-text-secondary hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors" title="Excluir">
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

        {/* Footer da Tabela */}
        <div className="px-6 py-4 border-t border-border bg-page/30 flex items-center justify-between">
          <span className="text-xs text-text-secondary">Mostrando {filteredContacts.length} contatos</span>
          <div className="flex gap-2">
            <button className="px-3 py-1.5 text-xs font-medium border border-border rounded-lg hover:bg-page disabled:opacity-50 text-text-primary" disabled>Anterior</button>
            <button className="px-3 py-1.5 text-xs font-medium border border-border rounded-lg hover:bg-page disabled:opacity-50 text-text-primary" disabled>Próxima</button>
          </div>
        </div>
      </div>

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-surface w-full max-w-md rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-border">

            <div className="p-5 border-b border-border flex justify-between items-center bg-page/50">
              <h2 className="text-lg font-bold text-text-primary">{editingId ? 'Editar Contato' : 'Novo Contato'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-text-secondary hover:text-text-primary p-1 rounded-full hover:bg-page transition-colors">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-5">

              {/* --- DROPDOWN DE TENANT --- */}
              <div>
                <label className="block text-sm font-medium mb-1.5 text-text-secondary">
                  Empresa <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    required
                    disabled={!!editingId} // Disable if editing (optional choice)
                    className="w-full rounded-xl border border-border bg-input px-4 py-2.5 text-text-primary focus:ring-2 focus:ring-saas-blue/50 outline-none transition-all appearance-none cursor-pointer disabled:opacity-60"
                    value={formData.tenantId}
                    onChange={e => setFormData({ ...formData, tenantId: e.target.value })}
                  >
                    <option value="" disabled>Selecione uma empresa...</option>
                    {tenant.map((tenant) => (
                      <option key={tenant.id} value={tenant.id}>
                        {tenant.name}
                      </option>
                    ))}
                  </select>
                  {/* Decorative Icon */}
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none">
                    <Building2 size={16} />
                  </div>
                </div>
              </div>
              {/* --------------------------- */}

              <div>
                <label className="block text-sm font-medium mb-1.5 text-text-secondary">Nome Completo</label>
                <input
                  type="text"
                  className="w-full rounded-xl border border-border bg-input px-4 py-2.5 text-text-primary focus:ring-2 focus:ring-saas-blue/50 outline-none transition-all placeholder-text-secondary/40"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ex: João Silva"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5 text-text-secondary">WhatsApp (com DDD)</label>
                <input
                  type="text"
                  required
                  className="w-full rounded-xl border border-border bg-input px-4 py-2.5 text-text-primary focus:ring-2 focus:ring-saas-blue/50 outline-none font-mono disabled:opacity-60 disabled:cursor-not-allowed"
                  value={formData.waId}
                  onChange={e => setFormData({ ...formData, waId: e.target.value })}
                  placeholder="Ex: 5511999998888"
                  disabled={!!editingId}
                />
                {editingId && (
                  <div className="flex items-center gap-1.5 mt-2 text-xs text-amber-500 bg-amber-50 dark:bg-amber-900/20 px-2 py-1.5 rounded-lg border border-amber-100 dark:border-amber-900/30">
                    <AlertCircle size={12} />
                    O número não pode ser alterado após a criação.
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5 text-text-secondary">Tags iniciais (opcional)</label>
                <input
                  type="text"
                  className="w-full rounded-xl border border-border bg-input px-4 py-2.5 text-text-primary focus:ring-2 focus:ring-saas-blue/50 outline-none"
                  value={formData.tags}
                  onChange={e => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="cliente, vip, lead..."
                />
                <p className="text-[10px] text-text-secondary mt-1">Separe as tags por vírgula.</p>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl text-text-secondary hover:bg-page transition-colors font-medium text-sm"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  // Disable submit if no tenant is selected (unless editing, where it might be pre-filled or handled differently)
                  disabled={!formData.tenantId && !editingId}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-saas-blue text-white hover:bg-saas-blue/90 transition-all shadow-lg shadow-saas-blue/20 font-medium text-sm active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Save size={18} />
                  Salvar
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
};