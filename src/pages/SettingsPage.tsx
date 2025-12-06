import React, { useState, useEffect } from 'react';
import { Edit, Trash, Plus, X, Save, Settings, Key, MessageSquare, Shield } from 'react-feather';

const API_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3000';

// Interface baseada no seu Schema do Prisma (Tenant)
interface Tenant {
  id: string;
  name: string;
  companyName: string;
  phoneNumberId: string;
  metaAccessToken: string;
  metaVerifyToken: string;
  geminiApiKey: string;
  botName: string;
  geminiPromptTemplate: string;
}

export const SettingsPage: React.FC = () => {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Estado do Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Campos do Formulário
  const [formData, setFormData] = useState({
    name: '',
    companyName: '',
    phoneNumberId: '',
    metaAccessToken: '',
    metaVerifyToken: '',
    geminiApiKey: '',
    botName: '',
    geminiPromptTemplate: '',
  });

  // --- AÇÕES DE API ---
// Helper para pegar headers (Evita repetir código e erros)
  const getAuthHeaders = () => {
    const token = localStorage.getItem('crm_token');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  const fetchTenants = async () => {
    setIsLoading(true);
    const token = localStorage.getItem('crm_token');

    // Se não tiver token, nem tenta chamar a API
    if (!token) {
        console.error("Token não encontrado.");
        setIsLoading(false);
        return;
    }

    try {
      const response = await fetch(`${API_URL}/tenant`, {
        method: 'GET',
        headers: getAuthHeaders() // <--- Usa o helper aqui
      });

      // Tratamento global de erro 401
      if (response.status === 401) {
        localStorage.removeItem('crm_token');
        localStorage.removeItem('crm_user');
        window.location.href = '/login';
        return;
      }

      if (response.ok) {
        const data = await response.json();
        setTenants(data);
      } else {
         const errorText = await response.text();
         throw new Error(errorText);
      }
    } catch (error) {
      console.error("Erro ao buscar tenants:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("ATENÇÃO: Excluir esta configuração vai parar o bot imediatamente. Tem certeza?")) return;
    
    try {
      
      const response = await fetch(`${API_URL}/tenant/${id}`, { 
          method: 'DELETE',
          headers: getAuthHeaders() // helper para os headers
      });
      
      if (response.status === 401) {
         alert("Sessão expirada.");
         window.location.href = '/login';
         return;
      }

      if (!response.ok) throw new Error("Falha ao excluir");

      fetchTenants(); 
    } catch (error) {
      alert("Erro ao excluir");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const url = editingId ? `${API_URL}/tenant/${editingId}` : `${API_URL}/tenant`;
      const method = editingId ? 'PATCH' : 'POST';

      const response = await fetch(url, {
        method,
        headers: getAuthHeaders(), // helper para os headers
        body: JSON.stringify(formData),
      });

      if (response.status === 401) {
         window.location.href = '/login';
         return;
      }

      if (!response.ok) throw new Error("Falha ao salvar");
      
      setIsModalOpen(false);
      fetchTenants();
      resetForm();

    } catch (error) {
      console.error(error);
      alert("Erro ao salvar configurações.");
    }
  };
  // --- AUXILIARES ---

  const openNewModal = () => {
    resetForm();
    setEditingId(null);
    setIsModalOpen(true);
  };

  const openEditModal = (tenant: Tenant) => {
    setEditingId(tenant.id);
    setFormData({
      name: tenant.name || '',
      companyName: tenant.companyName || '',
      phoneNumberId: tenant.phoneNumberId || '',
      metaAccessToken: tenant.metaAccessToken || '',
      metaVerifyToken: tenant.metaVerifyToken || '',
      geminiApiKey: tenant.geminiApiKey || '',
      botName: tenant.botName || '',
      geminiPromptTemplate: tenant.geminiPromptTemplate || '',
    });
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      companyName: '',
      phoneNumberId: '',
      metaAccessToken: '',
      metaVerifyToken: '',
      geminiApiKey: '',
      botName: '',
      geminiPromptTemplate: '',
    });
  };

  // Helper para mascarar tokens longos na visualização
  const maskToken = (token: string) => {
    if (!token) return 'Não configurado';
    if (token.length < 10) return '********';
    return `${token.substring(0, 6)}...${token.substring(token.length - 4)}`;
  };

  useEffect(() => {
    fetchTenants();
  }, []);

  return (
    <div className="p-6 lg:p-10 h-full overflow-y-auto bg-gray-50 dark:bg-background-dark text-slate-800 dark:text-white">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2 text-slate-700 dark:text-slate-100">
            <Settings className="text-primary" /> Configurações
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Gerencie suas conexões com WhatsApp e Inteligência Artificial.</p>
        </div>
        <button 
          onClick={openNewModal}
          className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg transition-colors shadow-md active:scale-95"
        >
          <Plus size={20} />
          Nova Conexão
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-10 text-slate-500">Carregando configurações...</div>
      ) : tenants.length === 0 ? (
         <div className="text-center py-10 text-slate-500 bg-white dark:bg-[#102222] rounded-xl border border-dashed border-slate-300 dark:border-white/10">
            <Settings className="mx-auto mb-2 opacity-50" size={48} />
            <p>Nenhuma conexão configurada.</p>
         </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {tenants.map((tenant) => (
            <div key={tenant.id} className="bg-white dark:bg-[#102222] border border-gray-200 dark:border-white/10 rounded-xl p-6 shadow-sm hover:shadow-md transition-all">
              
              {/* Cabeçalho do Card */}
              <div className="flex justify-between items-start mb-6 border-b border-gray-100 dark:border-white/5 pb-4">
                <div>
                    <h3 className="font-bold text-xl text-slate-800 dark:text-white">{tenant.name}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{tenant.companyName || 'Sem nome da empresa'}</p>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEditModal(tenant)} className="text-slate-400 hover:text-blue-500 p-2 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"><Edit size={18} /></button>
                  <button onClick={() => handleDelete(tenant.id)} className="text-slate-400 hover:text-red-500 p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"><Trash size={18} /></button>
                </div>
              </div>

              {/* Grid de Informações */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Coluna WhatsApp */}
                <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase text-primary tracking-wider flex items-center gap-1"><MessageSquare size={14}/> WhatsApp API</h4>
                    <div>
                        <p className="text-xs text-slate-400">Phone Number ID</p>
                        <p className="font-mono text-sm text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-black/20 p-1 rounded">{tenant.phoneNumberId || '-'}</p>
                    </div>
                    <div>
                        <p className="text-xs text-slate-400">Access Token</p>
                        <p className="font-mono text-xs text-slate-500 truncate">{maskToken(tenant.metaAccessToken)}</p>
                    </div>
                     <div>
                        <p className="text-xs text-slate-400">Verify Token (Webhook)</p>
                        <p className="font-mono text-xs text-slate-500">{tenant.metaVerifyToken || '-'}</p>
                    </div>
                </div>

                {/* Coluna IA */}
                <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase text-purple-500 tracking-wider flex items-center gap-1"><Key size={14}/> Inteligência Artificial</h4>
                    <div>
                        <p className="text-xs text-slate-400">Nome do Bot</p>
                        <p className="font-medium text-sm text-slate-700 dark:text-slate-200">{tenant.botName || '-'}</p>
                    </div>
                    <div>
                        <p className="text-xs text-slate-400">Gemini API Key</p>
                        <p className="font-mono text-xs text-slate-500 truncate">{maskToken(tenant.geminiApiKey)}</p>
                    </div>
                </div>
              </div>

              {/* Prompt Preview */}
              <div className="mt-6 pt-4 border-t border-gray-100 dark:border-white/5">
                 <p className="text-xs text-slate-400 mb-1">Prompt do Sistema (Resumo)</p>
                 <p className="text-xs text-slate-500 dark:text-slate-400 italic line-clamp-2 bg-slate-50 dark:bg-black/20 p-2 rounded">
                    {tenant.geminiPromptTemplate || 'Nenhum prompt configurado.'}
                 </p>
              </div>

              <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
                 <span className="font-mono select-all">ID: {tenant.id}</span>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* MODAL DE EDIÇÃO */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#102222] w-full max-w-3xl rounded-2xl shadow-2xl flex flex-col my-8 max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-gray-200 dark:border-white/10 flex justify-between items-center flex-shrink-0">
              <h2 className="text-xl font-bold text-slate-800 dark:text-white">{editingId ? 'Editar Conexão' : 'Nova Conexão'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-red-500 transition-colors">
                <X size={24} />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSave} className="p-6 space-y-6 overflow-y-auto">
              
              {/* Seção: Dados Gerais */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Nome Interno (Apelido)</label>
                    <input 
                      type="text" 
                      required
                      className="w-full rounded-lg border border-gray-300 dark:border-white/10 bg-white dark:bg-white/5 px-3 py-2 text-slate-800 dark:text-white focus:ring-2 focus:ring-primary outline-none"
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                      placeholder="Ex: Minha Loja Principal"
                    />
                  </div>
                   <div>
                    <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Nome da Empresa (Público)</label>
                    <input 
                      type="text" 
                      className="w-full rounded-lg border border-gray-300 dark:border-white/10 bg-white dark:bg-white/5 px-3 py-2 text-slate-800 dark:text-white focus:ring-2 focus:ring-primary outline-none"
                      value={formData.companyName}
                      onChange={e => setFormData({...formData, companyName: e.target.value})}
                      placeholder="Ex: Saviora Brasil"
                    />
                  </div>
              </div>

              <hr className="border-gray-200 dark:border-white/10" />

              {/* Seção: WhatsApp API */}
              <div>
                 <h3 className="text-sm font-bold text-primary uppercase tracking-wider mb-3 flex items-center gap-2"><MessageSquare size={16}/> Configuração WhatsApp</h3>
                 <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Phone Number ID</label>
                        <input 
                        type="text" 
                        className="w-full rounded-lg border border-gray-300 dark:border-white/10 bg-white dark:bg-white/5 px-3 py-2 text-slate-800 dark:text-white focus:ring-2 focus:ring-primary outline-none font-mono"
                        value={formData.phoneNumberId}
                        onChange={e => setFormData({...formData, phoneNumberId: e.target.value})}
                        placeholder="Ex: 803718522832292"
                        />
                    </div>
                     <div>
                        <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Meta Access Token (Permanente)</label>
                        <input 
                        type="text" 
                        className="w-full rounded-lg border border-gray-300 dark:border-white/10 bg-white dark:bg-white/5 px-3 py-2 text-slate-800 dark:text-white focus:ring-2 focus:ring-primary outline-none font-mono text-sm"
                        value={formData.metaAccessToken}
                        onChange={e => setFormData({...formData, metaAccessToken: e.target.value})}
                        placeholder="EAAV..."
                        />
                    </div>
                     <div>
                        <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Verify Token (Para Webhook)</label>
                        <input 
                        type="text" 
                        className="w-full rounded-lg border border-gray-300 dark:border-white/10 bg-white dark:bg-white/5 px-3 py-2 text-slate-800 dark:text-white focus:ring-2 focus:ring-primary outline-none font-mono"
                        value={formData.metaVerifyToken}
                        onChange={e => setFormData({...formData, metaVerifyToken: e.target.value})}
                        placeholder="Crie uma senha segura para o webhook"
                        />
                    </div>
                 </div>
              </div>

              <hr className="border-gray-200 dark:border-white/10" />

              {/* Seção: Inteligência Artificial */}
              <div>
                 <h3 className="text-sm font-bold text-purple-500 uppercase tracking-wider mb-3 flex items-center gap-2"><Shield size={16}/> Configuração IA (Gemini)</h3>
                 <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <div>
                            <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Nome do Bot</label>
                            <input 
                            type="text" 
                            className="w-full rounded-lg border border-gray-300 dark:border-white/10 bg-white dark:bg-white/5 px-3 py-2 text-slate-800 dark:text-white focus:ring-2 focus:ring-primary outline-none"
                            value={formData.botName}
                            onChange={e => setFormData({...formData, botName: e.target.value})}
                            placeholder="Ex: Bruna"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Gemini API Key</label>
                            <input 
                            type="text" 
                            className="w-full rounded-lg border border-gray-300 dark:border-white/10 bg-white dark:bg-white/5 px-3 py-2 text-slate-800 dark:text-white focus:ring-2 focus:ring-primary outline-none font-mono text-sm"
                            value={formData.geminiApiKey}
                            onChange={e => setFormData({...formData, geminiApiKey: e.target.value})}
                            placeholder="AIza..."
                            />
                        </div>
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Prompt do Sistema (Personalidade)</label>
                        <textarea 
                        className="w-full rounded-lg border border-gray-300 dark:border-white/10 bg-white dark:bg-white/5 px-3 py-2 text-slate-800 dark:text-white focus:ring-2 focus:ring-primary outline-none font-mono text-sm"
                        rows={6}
                        value={formData.geminiPromptTemplate}
                        onChange={e => setFormData({...formData, geminiPromptTemplate: e.target.value})}
                        placeholder="Você é a Bruna, uma consultora especialista..."
                        />
                        <p className="text-xs text-slate-400 mt-1">Use as variáveis: {'${botName}'}, {'${clientName}'}, {'${companyName}'}, {'${productData}'}.</p>
                    </div>
                 </div>
              </div>

            </form>

            {/* Modal Footer */}
            <div className="p-5 border-t border-gray-200 dark:border-white/10 flex justify-end gap-3 bg-gray-50 dark:bg-white/5 rounded-b-2xl flex-shrink-0">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-lg text-slate-600 hover:bg-gray-200 dark:text-slate-300 dark:hover:bg-white/10 transition-colors font-medium"
              >
                Cancelar
              </button>
              <button 
                onClick={handleSave}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white hover:bg-primary/90 transition-transform active:scale-95 font-medium shadow-lg shadow-primary/20"
              >
                <Save size={18} />
                Salvar Configurações
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};