// src/pages/SettingsPage.tsx
import React, { useState, useEffect } from 'react';
import { 
  Edit, Trash, Plus, X, Save, Settings, MessageSquare, Shield, Link as LinkIcon, 
  AlertTriangle, Check, Smartphone, BrainCircuit 
} from 'lucide-react';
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
  const [isSaving, setIsSaving] = useState(false);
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
      
      if (res.status === 401) {
          localStorage.removeItem('crm_token');
          // window.location.href = '/login';
          return;
      }
      
      if (res.ok) {
          const data = await res.json();
          setTenants(data);
      }
    } catch (err) { 
        console.error("Erro de rede ao buscar tenants:", err); 
    } 
    finally { setIsLoading(false); }
  };

  // 2. Busca Números Disponíveis
  const fetchAvailableSessions = async () => {
    try {
      const res = await fetch(`${API_URL}/whatsapp-session/available`, { headers: getAuthHeaders() });
      if (res.ok) {
          const data = await res.json();
          setAvailableSessions(data);
      }
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    fetchTenants();
    fetchAvailableSessions();
  }, []);

  // --- HANDLERS ---

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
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
    } finally {
        setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Excluir este Bot? O número do WhatsApp voltará a ficar disponível.")) return;
    try {
      await fetch(`${API_URL}/tenant/${id}`, { 
          method: 'DELETE', 
          headers: getAuthHeaders() 
      });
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
    <div className="p-6 lg:p-10 h-full overflow-y-auto bg-page text-text-primary transition-colors duration-200">
      
      {/* HEADER DE AÇÕES */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 bg-surface p-6 rounded-2xl border border-border shadow-sm">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2 text-text-primary">
            <Settings className="text-saas-blue" /> Configurações de Bots
          </h1>
          <p className="text-text-secondary text-sm mt-1">
            Conecte números de WhatsApp e configure a inteligência artificial dos seus atendentes.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          {/* Botão 1: Infraestrutura (Conectar Whats) */}
          <WhatsAppConnectButton onSuccess={fetchAvailableSessions} />
          
          {/* Botão 2: Lógica (Criar Bot) */}
          <button 
            onClick={openNewModal}
            className="flex items-center justify-center gap-2 bg-text-primary hover:bg-text-secondary text-surface px-4 py-2.5 rounded-xl transition-colors font-medium shadow-sm text-sm"
          >
            <Plus size={18} />
            Novo Bot
          </button>
        </div>
      </div>

      {/* LISTA DE BOTS (TENANTS) */}
      {isLoading ? (
        <div className="flex justify-center py-10 text-text-secondary animate-pulse">Carregando bots...</div>
      ) : tenants.length === 0 ? (
         <div className="text-center py-16 text-text-secondary border-2 border-dashed border-border rounded-2xl bg-surface/30">
            <MessageSquare size={48} className="mx-auto mb-3 opacity-20" />
            <p className="font-medium text-text-primary">Nenhum bot configurado.</p>
            <p className="text-sm mt-2">1. Conecte um WhatsApp <br/> 2. Clique em Novo Bot para começar.</p>
         </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {tenants.map((tenant) => (
            <div key={tenant.id} className="bg-surface border border-border rounded-2xl p-6 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-saas-blue opacity-0 group-hover:opacity-100 transition-opacity"></div>
              
              <div className="flex justify-between items-start mb-6 pb-4 border-b border-border">
                <div>
                    <h3 className="font-bold text-lg text-text-primary flex items-center gap-2">
                        {tenant.name}
                        {tenant.internalName && <span className="text-xs font-normal px-2 py-0.5 bg-page border border-border rounded-full text-text-secondary">{tenant.internalName}</span>}
                    </h3>
                    <p className="text-xs mt-1 uppercase tracking-wider font-bold text-saas-blue flex items-center gap-1">
                        <Check size={12} /> {tenant.companyName}
                    </p>
                </div>
                <div className="flex gap-1 opacity-100 lg:opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEditModal(tenant)} className="p-2 hover:bg-page text-text-secondary hover:text-saas-blue rounded-lg transition-colors"><Edit size={18}/></button>
                  <button onClick={() => handleDelete(tenant.id)} className="p-2 hover:bg-page text-text-secondary hover:text-red-500 rounded-lg transition-colors"><Trash size={18}/></button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Dados do Whats */}
                <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase text-green-600 flex items-center gap-1.5 mb-2"><Smartphone size={14}/> Conexão WhatsApp</h4>
                    {tenant.whatsappSession ? (
                        <div className="bg-green-50 dark:bg-green-900/10 p-3 rounded-xl border border-green-100 dark:border-green-900/30">
                            <p className="text-xs text-green-800 dark:text-green-400 font-bold flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                                Online • {tenant.whatsappSession.name || 'WhatsApp'}
                            </p>
                            <p className="text-[10px] font-mono mt-1 text-text-secondary truncate opacity-80" title={tenant.whatsappSession.phoneNumberId}>
                                ID: {tenant.whatsappSession.phoneNumberId}
                            </p>
                        </div>
                    ) : (
                        <div className="bg-red-50 dark:bg-red-900/10 p-3 rounded-xl border border-red-100 dark:border-red-900/30 text-red-600 text-xs flex items-center gap-2">
                            <AlertTriangle size={14}/> Sem número vinculado
                        </div>
                    )}
                </div>

                {/* Dados da IA */}
                <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase text-purple-600 flex items-center gap-1.5 mb-2"><BrainCircuit size={14}/> Agente IA</h4>
                    <div className="bg-page p-3 rounded-xl border border-border">
                        <div className="flex justify-between items-center">
                            <span className="text-xs text-text-secondary">Nome do Agente</span>
                            <span className="font-bold text-sm text-text-primary">{tenant.botName || 'Não definido'}</span>
                        </div>
                        <div className="mt-2 text-xs text-text-secondary truncate">
                            API Key: {tenant.geminiApiKey ? '••••••••' + tenant.geminiApiKey.slice(-4) : 'Não configurada'}
                        </div>
                    </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL DE CRIAÇÃO/EDIÇÃO DO BOT */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-surface w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh] border border-border overflow-hidden">
            
            <div className="p-6 border-b border-border flex justify-between items-center bg-page/50">
              <div className="flex items-center gap-3">
                  <div className="p-2 bg-saas-blue/10 rounded-lg text-saas-blue">
                      <Settings size={20} />
                  </div>
                  <h2 className="text-lg font-bold text-text-primary">
                    {editingId ? 'Editar Bot' : 'Configurar Novo Bot'}
                  </h2>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-text-secondary hover:text-text-primary p-1 hover:bg-page rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-6">
                
                {/* SELEÇÃO DE NÚMERO */}
                <div className="bg-page/50 p-5 rounded-xl border border-border">
                    <label className="text-sm font-bold text-text-primary mb-2 flex items-center gap-2">
                        <LinkIcon size={16} className="text-saas-blue" /> Vincular Número de WhatsApp
                    </label>
                    
                    <div className="relative">
                        <select 
                            required
                            className="w-full p-3 rounded-lg border border-border bg-input text-text-primary outline-none focus:ring-2 focus:ring-saas-blue/50 appearance-none cursor-pointer transition-all"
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
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-text-secondary">
                            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                        </div>
                    </div>

                    <p className="text-xs text-text-secondary mt-2 flex items-center gap-1">
                        <InfoIcon size={12}/> Não encontrou seu número? Clique em "Conectar WhatsApp" na tela anterior primeiro.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-text-secondary mb-1.5 uppercase tracking-wide">Nome Público (Perfil)</label>
                        <input type="text" className="w-full rounded-lg border border-border bg-input px-3 py-2.5 text-text-primary focus:ring-2 focus:ring-saas-blue/50 outline-none transition-all" required placeholder="Ex: Atendimento Loja"
                            value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-text-secondary mb-1.5 uppercase tracking-wide">Nome Interno (Gestão)</label>
                        <input type="text" className="w-full rounded-lg border border-border bg-input px-3 py-2.5 text-text-primary focus:ring-2 focus:ring-saas-blue/50 outline-none transition-all" placeholder="Ex: Bot Promoção"
                            value={formData.internalName} onChange={e => setFormData({...formData, internalName: e.target.value})} />
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-bold text-text-secondary mb-1.5 uppercase tracking-wide">Nome da Empresa (Para o Prompt)</label>
                    <input type="text" className="w-full rounded-lg border border-border bg-input px-3 py-2.5 text-text-primary focus:ring-2 focus:ring-saas-blue/50 outline-none transition-all" placeholder="Ex: Minha Loja Ltda"
                        value={formData.companyName} onChange={e => setFormData({...formData, companyName: e.target.value})} />
                </div>

                <hr className="border-border"/>

                <div className="space-y-4">
                    <h3 className="text-sm font-bold text-purple-600 uppercase tracking-wide flex items-center gap-2"><BrainCircuit size={16}/> Cérebro do Bot (Gemini)</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-text-secondary mb-1.5 uppercase tracking-wide">Nome do Assistente</label>
                            <input type="text" className="w-full rounded-lg border border-border bg-input px-3 py-2.5 text-text-primary focus:ring-2 focus:ring-saas-blue/50 outline-none transition-all" placeholder="Ex: Bia"
                                value={formData.botName} onChange={e => setFormData({...formData, botName: e.target.value})} />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-text-secondary mb-1.5 uppercase tracking-wide">API Key (Google AI Studio)</label>
                            <input type="password" className="w-full rounded-lg border border-border bg-input px-3 py-2.5 text-text-primary focus:ring-2 focus:ring-saas-blue/50 outline-none transition-all font-mono text-sm" placeholder="AIza..."
                                value={formData.geminiApiKey} onChange={e => setFormData({...formData, geminiApiKey: e.target.value})} />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-text-secondary mb-1.5 uppercase tracking-wide">Personalidade (Prompt do Sistema)</label>
                        <textarea rows={5} className="w-full rounded-lg border border-border bg-input px-3 py-2.5 text-text-primary focus:ring-2 focus:ring-saas-blue/50 outline-none transition-all font-mono text-sm resize-y"
                            placeholder="Você é um assistente útil e educado..."
                            value={formData.geminiPromptTemplate} onChange={e => setFormData({...formData, geminiPromptTemplate: e.target.value})} />
                        <p className="text-[10px] text-text-secondary mt-1.5 bg-page p-2 rounded border border-border inline-block">
                            Variáveis disponíveis: <code className="bg-surface px-1 rounded border border-border text-saas-blue">{'${botName}'}</code>, <code className="bg-surface px-1 rounded border border-border text-saas-blue">{'${companyName}'}</code>, <code className="bg-surface px-1 rounded border border-border text-saas-blue">{'${productData}'}</code>
                        </p>
                    </div>
                </div>

            </form>

            <div className="p-5 border-t border-border flex justify-end gap-3 bg-page/30">
                <button 
                    onClick={() => setIsModalOpen(false)} 
                    className="px-5 py-2.5 rounded-xl text-text-secondary hover:bg-page transition-colors font-medium text-sm"
                >
                    Cancelar
                </button>
                <button 
                    onClick={handleSave} 
                    disabled={isSaving}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-saas-blue text-white hover:bg-saas-blue/90 transition-all shadow-lg shadow-saas-blue/20 font-medium text-sm active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    {isSaving ? 'Salvando...' : <><Save size={18}/> Salvar Bot</>}
                </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

// Pequeno Helper para o ícone de info que usei no texto
const InfoIcon = ({size}: {size:number}) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
)