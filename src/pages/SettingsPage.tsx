// src/pages/SettingsPage.tsx

import React, { useState, useEffect } from 'react';
import { Edit, Trash, Plus, X, Save, Settings, MessageSquare, Shield, Link as LinkIcon, AlertTriangle } from 'lucide-react';
import { WhatsAppConnectButton } from '../components/WhatsAppConnectButton'; 

const API_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3000';

// --- TIPOS ---
interface WhatsappSession {
  id: string;
  phoneNumberId: string;
  name?: string;
  wabaId: string;
}

interface Tenant {
  id: string;
  name: string;
  internalName?: string;
  companyName: string;
  geminiApiKey: string;
  botName: string;
  geminiPromptTemplate: string;
  whatsappSession?: WhatsappSession; 
  whatsappSessionId?: string;
}

export const SettingsPage: React.FC = () => {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [availableSessions, setAvailableSessions] = useState<WhatsappSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Form
  const [formData, setFormData] = useState({
    name: '',
    internalName: '',
    companyName: '',
    geminiApiKey: '',
    botName: '',
    geminiPromptTemplate: '',
    whatsappSessionId: ''
  });

  const getAuthHeaders = () => {
    const token = localStorage.getItem('crm_token');
    return { 
      'Content-Type': 'application/json', 
      'Authorization': `Bearer ${token}`,
      'ngrok-skip-browser-warning': 'true'
    };
  };

  // 1. Busca Bots Criados
  const fetchTenants = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`${API_URL}/tenant`, { headers: getAuthHeaders() });
      if (res.status === 401) return window.location.href = '/login';
      if (res.ok) setTenants(await res.json());
    } catch (err) { console.error(err); } 
    finally { setIsLoading(false); }
  };

  // 2. Busca Números Disponíveis
  const fetchAvailableSessions = async () => {
    try {
      const res = await fetch(`${API_URL}/whatsapp-session/available`, { headers: getAuthHeaders() });
      if (res.ok) setAvailableSessions(await res.json());
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    fetchTenants();
    fetchAvailableSessions();
    
    // Init Facebook SDK (Garante que carrega na página principal também)
    // @ts-ignore
    window.fbAsyncInit = function() {
        // @ts-ignore
        window.FB.init({
          appId      : 'SEU_APP_ID', // <--- PREENCHA AQUI SEU APP ID
          cookie     : true,
          xfbml      : true,
          version    : 'v21.0'
        });
    };
    (function(d, s, id){
       var js, fjs = d.getElementsByTagName(s)[0];
       if (d.getElementById(id)) {return;}
       js = d.createElement(s) as HTMLScriptElement; js.id = id;
       // @ts-ignore
       js.src = "https://connect.facebook.net/en_US/sdk.js";
       // @ts-ignore
       fjs.parentNode.insertBefore(js, fjs);
    }(document, 'script', 'facebook-jssdk'));
  }, []);

  // --- HANDLERS ---

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingId ? `${API_URL}/tenant/${editingId}` : `${API_URL}/tenant`;
      const method = editingId ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
          const err = await res.json();
          throw new Error(err.message || "Falha ao salvar");
      }
      
      setIsModalOpen(false);
      fetchTenants(); 
      fetchAvailableSessions();
      
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Excluir este Bot? O número do WhatsApp voltará a ficar disponível.")) return;
    try {
      await fetch(`${API_URL}/tenant/${id}`, { method: 'DELETE', headers: getAuthHeaders() });
      fetchTenants();
      fetchAvailableSessions();
    } catch (e) { alert("Erro ao excluir"); }
  };

  // --- MODAL HELPERS ---

  const openNewModal = () => {
    setFormData({
      name: '', internalName: '', companyName: '',
      geminiApiKey: '', botName: '', geminiPromptTemplate: '',
      whatsappSessionId: ''
    });
    setEditingId(null);
    fetchAvailableSessions(); 
    setIsModalOpen(true);
  };

  const openEditModal = (tenant: Tenant) => {
    setEditingId(tenant.id);
    setFormData({
      name: tenant.name,
      internalName: tenant.internalName || '',
      companyName: tenant.companyName || '',
      geminiApiKey: tenant.geminiApiKey || '',
      botName: tenant.botName || '',
      geminiPromptTemplate: tenant.geminiPromptTemplate || '',
      whatsappSessionId: tenant.whatsappSession?.id || '' 
    });
    setIsModalOpen(true);
  };

  return (
    <div className="p-6 lg:p-10 h-full overflow-y-auto bg-gray-50 dark:bg-background-dark text-slate-800 dark:text-white">
      
      {/* HEADER DE AÇÕES */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 bg-white dark:bg-[#102222] p-6 rounded-xl border border-gray-200 dark:border-white/10 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2 text-slate-800 dark:text-white">
            <Settings className="text-primary" /> Meus Bots
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Conecte números e configure a inteligência dos seus atendentes.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          {/* Botão 1: Infraestrutura (Conectar Whats) */}
          <WhatsAppConnectButton onSuccess={fetchAvailableSessions} />
          
          {/* Botão 2: Lógica (Criar Bot) */}
          <button 
            onClick={openNewModal}
            className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-900 dark:bg-primary dark:hover:bg-primary/90 text-white px-4 py-2 rounded-lg transition-colors font-medium shadow-sm text-sm"
          >
            <Plus size={18} />
            Novo Bot
          </button>
        </div>
      </div>

      {/* LISTA DE BOTS (TENANTS) */}
      {isLoading ? (
        <div className="flex justify-center py-10">Carregando...</div>
      ) : tenants.length === 0 ? (
         <div className="text-center py-16 text-slate-400 border-2 border-dashed border-slate-200 dark:border-white/5 rounded-2xl">
            <MessageSquare size={48} className="mx-auto mb-3 opacity-20" />
            <p>Nenhum bot configurado.</p>
            <p className="text-sm mt-2">1. Conecte um WhatsApp <br/> 2. Clique em Novo Bot</p>
         </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {tenants.map((tenant) => (
            <div key={tenant.id} className="bg-white dark:bg-[#102222] border border-gray-200 dark:border-white/10 rounded-xl p-6 shadow-sm hover:shadow-md transition-all group">
              
              <div className="flex justify-between items-start mb-6 pb-4 border-b border-gray-100 dark:border-white/5">
                <div>
                    <h3 className="font-bold text-lg text-slate-800 dark:text-white flex items-center gap-2">
                        {tenant.name}
                        {tenant.internalName && <span className="text-xs font-normal px-2 py-0.5 bg-slate-100 dark:bg-white/10 rounded-full text-slate-500">{tenant.internalName}</span>}
                    </h3>
                    
                    {/* CORREÇÃO 1: Removido text-slate-500 para evitar conflito com text-primary */}
                    <p className="text-xs mt-1 uppercase tracking-wider font-bold text-primary">
                        {tenant.companyName}
                    </p>
                </div>
                <div className="flex gap-1 opacity-100 lg:opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEditModal(tenant)} className="p-2 hover:bg-blue-50 text-blue-600 rounded"><Edit size={18}/></button>
                  <button onClick={() => handleDelete(tenant.id)} className="p-2 hover:bg-red-50 text-red-500 rounded"><Trash size={18}/></button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Dados do Whats */}
                <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase text-green-600 flex items-center gap-1"><MessageSquare size={14}/> Conexão WhatsApp</h4>
                    {tenant.whatsappSession ? (
                        <div className="bg-green-50 dark:bg-green-900/10 p-2 rounded border border-green-100 dark:border-green-900/30">
                            <p className="text-xs text-green-800 dark:text-green-400 font-bold flex items-center gap-1">
                                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                                Online • {tenant.whatsappSession.name || 'WhatsApp'}
                            </p>
                            <p className="text-[10px] font-mono mt-1 text-slate-500 truncate" title={tenant.whatsappSession.phoneNumberId}>ID: {tenant.whatsappSession.phoneNumberId}</p>
                        </div>
                    ) : (
                        <div className="bg-red-50 p-2 rounded border border-red-100 text-red-600 text-xs flex items-center gap-1">
                            <AlertTriangle size={12}/> Sem número vinculado
                        </div>
                    )}
                </div>

                {/* Dados da IA */}
                <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase text-purple-600 flex items-center gap-1"><Shield size={14}/> Agente IA</h4>
                    <div>
                        <p className="text-xs text-slate-400">Nome do Agente</p>
                        <p className="font-medium text-sm">{tenant.botName || 'Não definido'}</p>
                    </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL DE CRIAÇÃO/EDIÇÃO DO BOT */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-[#102222] w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
            
            <div className="p-6 border-b border-gray-100 dark:border-white/10 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800 dark:text-white">
                {editingId ? 'Editar Bot' : 'Configurar Novo Bot'}
              </h2>
              <button onClick={() => setIsModalOpen(false)}><X className="text-slate-400 hover:text-red-500"/></button>
            </div>

            <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-6">
                
                {/* SELEÇÃO DE NÚMERO */}
                <div className="bg-slate-50 dark:bg-white/5 p-4 rounded-xl border border-slate-200 dark:border-white/10">
                    
                    {/* CORREÇÃO 2: Removido 'block' e mantido 'flex' */}
                    <label className="text-sm font-bold text-slate-700 dark:text-white mb-2 flex items-center gap-2">
                        <LinkIcon size={16} /> Vincular Número de WhatsApp
                    </label>
                    
                    <select 
                        required
                        className="w-full p-3 rounded-lg border border-gray-300 dark:border-white/10 bg-white dark:bg-black/20 outline-none focus:ring-2 focus:ring-primary"
                        value={formData.whatsappSessionId}
                        onChange={e => setFormData({...formData, whatsappSessionId: e.target.value})}
                    >
                        <option value="">-- Selecione um número conectado --</option>
                        
                        {editingId && tenants.find(t => t.id === editingId)?.whatsappSession && (
                             <option value={tenants.find(t => t.id === editingId)?.whatsappSession!.id}>
                                (Atual) {tenants.find(t => t.id === editingId)?.whatsappSession!.name} - {tenants.find(t => t.id === editingId)?.whatsappSession!.phoneNumberId}
                             </option>
                        )}

                        {availableSessions.map(session => (
                            <option key={session.id} value={session.id}>
                                {session.name || 'WhatsApp'} ({session.phoneNumberId}) - Disponível
                            </option>
                        ))}
                    </select>

                    <p className="text-xs text-slate-500 mt-2">
                        Não encontrou seu número? Clique em "Conectar WhatsApp" na tela anterior primeiro.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="label-text">Nome Público (Perfil)</label>
                        <input type="text" className="input-field" required placeholder="Ex: Atendimento Loja"
                            value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                    </div>
                    <div>
                        <label className="label-text">Nome Interno (Gestão)</label>
                        <input type="text" className="input-field" placeholder="Ex: Bot Promoção"
                            value={formData.internalName} onChange={e => setFormData({...formData, internalName: e.target.value})} />
                    </div>
                </div>

                <div>
                    <label className="label-text">Nome da Empresa (Para o Prompt)</label>
                    <input type="text" className="input-field" placeholder="Ex: Minha Loja Ltda"
                        value={formData.companyName} onChange={e => setFormData({...formData, companyName: e.target.value})} />
                </div>

                <hr className="border-gray-100 dark:border-white/5"/>

                <div className="space-y-4">
                    <h3 className="text-sm font-bold text-purple-600 uppercase tracking-wide">Cérebro do Bot (Gemini)</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="label-text">Nome do Assistente</label>
                            <input type="text" className="input-field" placeholder="Ex: Bia"
                                value={formData.botName} onChange={e => setFormData({...formData, botName: e.target.value})} />
                        </div>
                        <div>
                            <label className="label-text">API Key (Google AI Studio)</label>
                            <input type="password" className="input-field font-mono text-sm" placeholder="AIza..."
                                value={formData.geminiApiKey} onChange={e => setFormData({...formData, geminiApiKey: e.target.value})} />
                        </div>
                    </div>

                    <div>
                        <label className="label-text">Personalidade (Prompt do Sistema)</label>
                        <textarea rows={5} className="input-field font-mono text-sm" 
                            placeholder="Você é um assistente útil..."
                            value={formData.geminiPromptTemplate} onChange={e => setFormData({...formData, geminiPromptTemplate: e.target.value})} />
                        <p className="text-[10px] text-slate-400 mt-1">Variáveis: {'${botName}'}, {'${companyName}'}, {'${productData}'}</p>
                    </div>
                </div>

            </form>

            <div className="p-6 border-t border-gray-100 dark:border-white/10 flex justify-end gap-3">
                <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-500 hover:bg-slate-100 rounded-lg">Cancelar</button>
                <button onClick={handleSave} className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-primary/90 flex items-center gap-2 shadow-lg shadow-primary/20">
                    <Save size={18}/> Salvar Bot
                </button>
            </div>

          </div>
        </div>
      )}

      {/* Helper CSS Classes */}
      <style>{`
        .label-text { @apply block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wide; }
        .input-field { @apply w-full rounded-lg border border-gray-300 dark:border-white/10 bg-white dark:bg-white/5 px-3 py-2 text-slate-800 dark:text-white focus:ring-2 focus:ring-primary outline-none transition-all; }
      `}</style>
    </div>
  );
};