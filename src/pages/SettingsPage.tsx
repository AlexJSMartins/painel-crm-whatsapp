// frontend/src/pages/SettingsPage.tsx
import React, { useState, useEffect } from 'react';
import {
  Edit, Trash, Plus, X, Save, Settings, MessageSquare, Link as LinkIcon,
  AlertTriangle, Check, Smartphone, BrainCircuit, Loader, Info, Key, Lock, RefreshCw, Copy, Printer,
} from 'lucide-react';
import { WhatsAppConnectButton } from '../components/WhatsAppConnectButton';

const API_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3000';

// --- TIPOS ---
interface WhatsappSession {
  id: string;
  phoneNumberId: string;
  name?: string;
  wabaId: string;
  tenant?: { id: string; name: string };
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
  // Integração com Webhook n8n
  webhookUrl?: string;
  apiKey?: string;
  n8nWebhookToken?: string;
  // Flags para limites de plano
  maxBots?: number;
  hasAutomation?: boolean;
}

interface Notification {
  show: boolean;
  message: string;
  type: 'success' | 'error';
}

export const SettingsPage: React.FC = () => {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [availableSessions, setAvailableSessions] = useState<WhatsappSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  //=================================================================
  //  Gerenciamento de impressoras (tokens)
  //=================================================================
  const [printerToken, setPrinterToken] = useState('');
  const [isGeneratingPrinter, setIsGeneratingPrinter] = useState(false);

  // Feedback
  const [notification, setNotification] = useState<Notification>({ show: false, message: '', type: 'success' });
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Gerenciamento de sessões (números)
  const [allSessions, setAllSessions] = useState<WhatsappSession[]>([]);
  const [isNumbersModalOpen, setIsNumbersModalOpen] = useState(false);

  // ========================================================================
  //  Função para gerar token aleatório do n8n no Frontend
  // ========================================================================
  const generateN8nToken = () => {
    const randomString = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const newToken = `sf-token-${randomString}`;
    setFormData({ ...formData, n8nWebhookToken: newToken });
    showToast('Novo token gerado! Lembre-se de salvar o bot.', 'success');
  };

  const fetchAllSessions = async () => {
    try {
      const res = await fetch(`${API_URL}/whatsapp-session`, { headers: getAuthHeaders() });
      if (res.ok) setAllSessions(await res.json());
    } catch (err) { console.error(err); }
  };

  // Garante que a lista de todos os números carregue quando a página abrir
  useEffect(() => {
    fetchTenants();
    fetchAvailableSessions();
    fetchAllSessions(); // Carrega todos os números para o modal de gerenciamento
  }, []);

  const handleRenameSession = async (id: string, currentName: string) => {
    const newName = window.prompt("Digite um nome de identificação para este número (Ex: Suporte SP):", currentName || "");
    if (!newName || newName.trim() === currentName) return;

    try {
      const res = await fetch(`${API_URL}/whatsapp-session/${id}/name`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ name: newName.trim() })
      });
      if (!res.ok) throw new Error("Erro ao renomear");

      showToast("Nome atualizado!", "success");
      fetchAllSessions();
      fetchAvailableSessions();
    } catch (e: any) {
      showToast(e.message, "error");
    }
  };

  const handleDeleteSession = async (id: string) => {
    if (!window.confirm("Tem certeza que deseja desconectar e excluir este número? Ele será removido permanentemente.")) return;

    try {
      const res = await fetch(`${API_URL}/whatsapp-session/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Erro ao excluir");
      }
      showToast("Número removido com sucesso!", "success");
      fetchAllSessions();
      fetchAvailableSessions();
    } catch (e: any) {
      showToast(e.message, "error");
    }
  };

  // Form 
  const [formData, setFormData] = useState({
    name: '',
    internalName: '',
    companyName: '',
    geminiApiKey: '',
    botName: '',
    geminiPromptTemplate: '',
    whatsappSessionId: '',
    webhookUrl: '',
    n8nWebhookToken: ''
  });

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ show: true, message, type });
    setTimeout(() => setNotification({ show: false, message: '', type: 'success' }), 4000);
  };

  const getAuthHeaders = () => {
    const token = localStorage.getItem('crm_token');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      'ngrok-skip-browser-warning': 'true'
    };
  };

  const fetchTenants = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`${API_URL}/tenant`, { headers: getAuthHeaders() });
      if (res.ok) setTenants(await res.json());
    } catch (err) {
      console.error("Erro ao buscar tenants:", err);
    } finally { setIsLoading(false); }
  };

  const fetchAvailableSessions = async () => {
    try {
      const res = await fetch(`${API_URL}/whatsapp-session/available`, { headers: getAuthHeaders() });
      if (res.ok) setAvailableSessions(await res.json());
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    fetchTenants();
    fetchAvailableSessions();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    setIsSaving(true);
    try {
      const url = editingId ? `${API_URL}/tenant/${editingId}` : `${API_URL}/tenant`;
      const method = editingId ? 'PATCH' : 'POST';

      // 1. Clonamos o formData
      const payloadToSave: any = { ...formData };

      // 2. CORREÇÃO: Limpamos o ID para desvincular corretamente no Backend
      if (!payloadToSave.whatsappSessionId || payloadToSave.whatsappSessionId === '') {
        payloadToSave.whatsappSessionId = null; // Garante o null absoluto
      }

      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify(payloadToSave),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.message || "Falha ao salvar configurações");
      }

      showToast(editingId ? "Configurações atualizadas!" : "Novo Bot criado com sucesso!");
      setIsModalOpen(false);
      fetchTenants();
      fetchAvailableSessions();
      fetchAllSessions(); // Garante atualização da lista geral também
    } catch (error: any) {
      showToast(error.message, "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Excluir este Bot? O número do WhatsApp voltará a ficar disponível.")) return;

    setActionLoading(id + 'delete');
    try {
      const res = await fetch(`${API_URL}/tenant/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (res.ok) {
        showToast("Bot excluído com sucesso");
        fetchTenants();
        fetchAvailableSessions();
      }
    } catch (e) {
      showToast("Erro ao excluir o bot", "error");
    } finally {
      setActionLoading(null);
    }
  };

  const copyApiKey = (key: string) => {
    navigator.clipboard.writeText(key);
    showToast('Chave copiada para a área de transferência!', 'success');
  };

  // ========================================================================
  //  Função para gerar nova chave de API (token) para o tenant
  // ========================================================================
  const regenerateApiKey = async () => {
    if (!editingId) return;
    if (!window.confirm('CUIDADO: Ao gerar uma nova chave, sua automação atual no n8n vai parar de funcionar até você colar a nova chave no n8n. Deseja continuar?')) return;

    try {
      const res = await fetch(`${API_URL}/tenant/${editingId}/regenerate-api-key`, {
        method: 'PATCH',
        headers: getAuthHeaders()
      });

      if (!res.ok) throw new Error("Falha ao gerar nova chave");

      const data = await res.json();

      // Atualiza o estado da tela instantaneamente para ele ver a nova chave
      setTenants(prev => prev.map(t => t.id === editingId ? { ...t, apiKey: data.apiKey } : t));
      showToast('Nova chave de segurança gerada!', 'success');

    } catch (error) {
      showToast('Erro ao gerar chave', 'error');
    }
  };

  // ========================================================================
  //  Função para gerar token da impressora
  // ========================================================================
  const generatePrinterToken = async () => {
    setIsGeneratingPrinter(true);
    try {
      // Essa é a rota padrão que criamos antes, que usa o req.user.tenantId
      const res = await fetch(`${API_URL}/printers/device-token`, { headers: getAuthHeaders() });
      if (!res.ok) throw new Error("Falha ao gerar token da impressora");
      const data = await res.json();
      setPrinterToken(data.deviceToken);
      showToast('Token gerado com sucesso!', 'success');
    } catch (error: any) {
      showToast(error.message, 'error');
    } finally {
      setIsGeneratingPrinter(false);
    }
  };

  // ========================================================================
  //  Funções para abrir os modais de criação e edição
  // ========================================================================
  const openNewModal = () => {
    setFormData({
      name: '', internalName: '', companyName: '',
      geminiApiKey: '', botName: '', geminiPromptTemplate: '',
      whatsappSessionId: '', webhookUrl: '', n8nWebhookToken: ''
    });
    setEditingId(null);
    fetchAvailableSessions();
    setIsModalOpen(true);
  };

  const openEditModal = (tenant: Tenant) => {

    setEditingId(tenant.id);// Garante que o ID do tenant seja armazenado para edição
    setPrinterToken('');// Garante que o token da impressora seja limpo ao abrir o modal de edição

    // Preenche o formulário com os dados do tenant selecionado
    setFormData({
      name: tenant.name,
      internalName: tenant.internalName || '',
      companyName: tenant.companyName || '',
      geminiApiKey: tenant.geminiApiKey || '',
      botName: tenant.botName || '',
      geminiPromptTemplate: tenant.geminiPromptTemplate || '',
      whatsappSessionId: tenant.whatsappSession?.id || '',
      webhookUrl: tenant.webhookUrl || '',
      n8nWebhookToken: tenant.n8nWebhookToken || ''
    });
    setIsModalOpen(true);
  };

  // =========================================================================
  // 🚀 LÓGICA DE LIMITES DO PLANO (Feature Flags)
  // =========================================================================

  // Pega as regras do plano baseadas no primeiro bot que o cliente tem (se houver)
  // Se não tiver nenhum, assume limite 1 e sem automação (plano free padrão)
  const currentBotsCount = tenants.length;
  const maxAllowedBots = tenants[0]?.maxBots || 1;
  const hasAutomationEnabled = tenants[0]?.hasAutomation || false;

  // Verifica se ele pode criar mais um
  const canCreateNewBot = currentBotsCount < maxAllowedBots;

  return (
    <div className="p-6 lg:p-10 h-full overflow-y-auto bg-page">

      {/* TOAST FEEDBACK */}
      {notification.show && (
        <div className={`fixed top-5 right-5 z-[100] flex items-center gap-3 px-5 py-3 rounded-xl shadow-2xl animate-in slide-in-from-right border ${notification.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
          }`}>
          {notification.type === 'success' ? <Check size={20} /> : <AlertTriangle size={20} />}
          <span className="font-bold">{notification.message}</span>
        </div>
      )}

      {/* HEADER DE AÇÕES */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 bg-surface p-6 rounded-2xl border border-[var(--input-border)] shadow-sm">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2 text-text-primary">
            <Settings className="text-[var(--saas-primary)]" /> Configurações de Bots
          </h1>
          <p className="text-text-secondary text-sm mt-1">
            Conecte números e configure a IA dos seus atendentes.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto items-center">
          {/* BOTÃO "GERENCIAR NÚMEROS" */}
          <button
            onClick={() => { fetchAllSessions(); setIsNumbersModalOpen(true); }}
            className="btn-primary"
          >
            <Smartphone size={18} /> Gerenciar Números
          </button>


          <WhatsAppConnectButton onSuccess={fetchAvailableSessions} />

          {/* BOTÃO "NOVO BOT" BLOQUEADO SE ATINGIR O LIMITE */}
          {canCreateNewBot ? (
            <button onClick={openNewModal} className="btn-primary">
              <Plus size={18} /> Novo Bot
            </button>
          ) : (
            <button
              disabled
              className="bg-slate-200 text-slate-500 px-4 py-2.5 rounded-xl font-bold flex items-center gap-2 cursor-not-allowed opacity-80 border border-slate-300"
              title={`Limite de ${maxAllowedBots} bot(s) do seu plano atingido.`}
            >
              <Lock size={16} /> Limite Atingido
            </button>
          )}
        </div>
      </div>

      {/* LISTA DE BOTS */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 text-text-secondary gap-3">
          <Loader className="animate-spin text-[var(--saas-primary)]" size={32} />
          <p className="animate-pulse">Carregando configurações...</p>
        </div>
      ) : tenants.length === 0 ? (
        <div className="text-center py-16 text-text-secondary border-2 border-dashed border-[var(--input-border)] rounded-2xl bg-surface/30">
          <MessageSquare size={48} className="mx-auto mb-3 opacity-20" />
          <p className="font-medium text-text-primary">Nenhum bot configurado.</p>
          <p className="text-sm mt-2">Conecte um WhatsApp e clique em "Novo Bot".</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {tenants.map((tenant) => (
            <div key={tenant.id} className="bg-surface border border-[var(--input-border)] rounded-2xl p-6 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-[var(--saas-primary)] opacity-0 group-hover:opacity-100 transition-opacity"></div>

              <div className="flex justify-between items-start mb-6 pb-4 border-b border-[var(--input-border)]">
                <div>
                  <h3 className="font-bold text-lg text-text-primary flex items-center gap-2">
                    {tenant.name}
                    {tenant.internalName && (
                      <span className="text-[10px] px-2 py-0.5 bg-page border border-[var(--input-border)] rounded-full text-text-secondary uppercase">
                        {tenant.internalName}
                      </span>
                    )}
                  </h3>
                  <p className="text-xs mt-1 uppercase tracking-wider font-bold text-[var(--saas-primary)] flex items-center gap-1">
                    <Check size={12} /> {tenant.companyName}
                  </p>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEditModal(tenant)} className="p-2 hover:bg-page text-text-secondary hover:text-[var(--saas-primary)] rounded-lg transition-colors">
                    <Edit size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(tenant.id)}
                    disabled={actionLoading === tenant.id + 'delete'}
                    className="p-2 hover:bg-page text-text-secondary hover:text-red-500 rounded-lg transition-colors disabled:opacity-30"
                  >
                    {actionLoading === tenant.id + 'delete' ? <Loader className="animate-spin" size={18} /> : <Trash size={18} />}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* WhatsApp Status */}
                <div className="space-y-3">
                  <h4 className="text-[10px] font-bold uppercase text-green-600 flex items-center gap-1.5"><Smartphone size={14} /> Conexão</h4>
                  {tenant.whatsappSession ? (
                    <div className="bg-green-500/10 p-3 rounded-xl border border-green-500/20">
                      <p className="text-xs text-green-600 font-bold flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                        {tenant.whatsappSession.name || 'WhatsApp'}
                      </p>
                      <p className="text-[10px] font-mono mt-1 text-text-secondary opacity-70">
                        ID: {tenant.whatsappSession.phoneNumberId}
                      </p>
                    </div>
                  ) : (
                    <div className="bg-red-500/10 p-3 rounded-xl border border-red-500/20 text-red-600 text-xs flex items-center gap-2 italic">
                      <AlertTriangle size={14} /> Sem número vinculado
                    </div>
                  )}
                </div>

                {/* AI Status */}
                <div className="space-y-3">
                  <h4 className="text-[10px] font-bold uppercase text-purple-600 flex items-center gap-1.5"><BrainCircuit size={14} /> Agente IA</h4>
                  <div className="bg-page p-3 rounded-xl border border-[var(--input-border)]">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] text-text-secondary uppercase">Nome</span>
                      <span className="font-bold text-sm text-text-primary">{tenant.botName || 'MIA'}</span>
                    </div>
                    <div className="mt-2 text-[10px] text-text-secondary truncate font-mono opacity-60">
                      KEY: {tenant.geminiApiKey ? '••••' + tenant.geminiApiKey.slice(-4) : 'PENDENTE'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL CONFIGURAÇÃO */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-surface w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh] border border-[var(--input-border)] overflow-hidden">

            <div className="p-6 border-b border-[var(--input-border)] flex justify-between items-center bg-page/50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[var(--saas-primary)]/10 rounded-lg text-[var(--saas-primary)]">
                  <Settings size={20} />
                </div>
                <h2 className="text-lg font-bold text-text-primary">
                  {editingId ? 'Editar Configurações' : 'Configurar Atendente'}
                </h2>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-text-secondary hover:text-red-500 transition-colors">
                <X size={24} />
              </button>
            </div>

            <form id="tenant-form" onSubmit={handleSave} className="p-6 overflow-y-auto space-y-6">

              {/* SELEÇÃO DE NÚMERO */}
              <div className="bg-page/50 p-5 rounded-xl border border-[var(--input-border)]">
                <label className="input-label flex items-center gap-2 text-text-primary">
                  <LinkIcon size={14} className="text-[var(--saas-primary)]" /> Número de WhatsApp
                </label>
                <select
                  required={!editingId} // Só é obrigatório se for um Novo Bot!
                  className="input-field cursor-pointer"
                  value={formData.whatsappSessionId}
                  onChange={e => setFormData({ ...formData, whatsappSessionId: e.target.value })}
                >
                  <option value="">-- Nenhum (Desvincular Número) --</option>

                  {/* Caso esteja editando, mostra o número atual já vinculado */}
                  {editingId && tenants.find(t => t.id === editingId)?.whatsappSession && (
                    <option value={tenants.find(t => t.id === editingId)?.whatsappSession!.id}>
                      {` (Atual) ${tenants.find(t => t.id === editingId)?.whatsappSession!.name || 'WhatsApp'} - ID: ${tenants.find(t => t.id === editingId)?.whatsappSession!.phoneNumberId}`}
                    </option>
                  )}

                  {/* Lista os números disponíveis */}
                  {availableSessions.map(session => (
                    <option key={session.id} value={session.id}>
                      {`${session.name || 'WhatsApp'} - ID: ${session.phoneNumberId}`}
                    </option>
                  ))}
                </select>

                <p className="text-[10px] text-text-secondary mt-2 flex items-center gap-1 italic">
                  <Info size={12} className="text-[var(--saas-primary)]" />
                  Certifique-se de selecionar o ID correto do número configurado na Meta.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="input-label">Nome de Exibição</label>
                  <input type="text" className="input-field" required placeholder="Ex: Suporte VIP"
                    value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                </div>
                <div>
                  <label className="input-label">Identificador Interno</label>
                  <input type="text" className="input-field" placeholder="Ex: Bot Campanha X"
                    value={formData.internalName} onChange={e => setFormData({ ...formData, internalName: e.target.value })} />
                </div>
              </div>

              <div>
                <label className="input-label">Nome da Empresa</label>
                <input type="text" className="input-field" placeholder="Nome que a IA usará"
                  value={formData.companyName} onChange={e => setFormData({ ...formData, companyName: e.target.value })} />
              </div>

              <div className="space-y-4 pt-4 border-t border-[var(--input-border)]">
                <h3 className="text-sm font-bold text-purple-600 flex items-center gap-2">
                  <BrainCircuit size={18} /> Inteligência Artificial
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="input-label">Nome do Robô</label>
                    <input type="text" className="input-field" placeholder="Ex: Bia"
                      value={formData.botName} onChange={e => setFormData({ ...formData, botName: e.target.value })} />
                  </div>
                  <div>
                    <label className="input-label">Gemini API Key</label>
                    <input type="password" className="input-field font-mono" placeholder="AIza..."
                      value={formData.geminiApiKey} onChange={e => setFormData({ ...formData, geminiApiKey: e.target.value })} />
                  </div>
                </div>

                <div>
                  <label className="input-label">Prompt de Sistema (Personalidade)</label>
                  <textarea rows={5} className="input-field font-mono text-xs"
                    placeholder="Defina como o bot deve se comportar..."
                    value={formData.geminiPromptTemplate} onChange={e => setFormData({ ...formData, geminiPromptTemplate: e.target.value })} />
                  <div className="flex gap-2 mt-2">
                    <span className="text-[9px] bg-page border px-1.5 py-0.5 rounded text-text-secondary font-mono">{`\${botName}`}</span>
                    <span className="text-[9px] bg-page border px-1.5 py-0.5 rounded text-text-secondary font-mono">{`\${companyName}`}</span>
                  </div>
                </div>
              </div>

              {/* =================================================================
                  EXIBE INTEGRAÇÃO APENAS SE O PLANO PERMITIR
              ================================================================= */}

              {hasAutomationEnabled && (
                <div className="space-y-4 pt-4 border-t border-[var(--input-border)]">
                  <h3 className="text-sm font-bold text-blue-600 flex items-center gap-2">
                    <LinkIcon size={18} /> Integração Avançada (Webhooks)
                  </h3>

                  <div className="grid grid-cols-1 gap-4">
                    {editingId && tenants.find(t => t.id === editingId)?.apiKey && (
                      <div>
                        <label className="input-label flex items-center gap-1"><Key size={14} /> Chave da API (Token)</label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            readOnly
                            className="input-field font-mono text-xs bg-page/50 cursor-not-allowed text-text-secondary flex-1"
                            value={tenants.find(t => t.id === editingId)?.apiKey}
                          />
                          <button
                            type="button"
                            onClick={() => copyApiKey(tenants.find(t => t.id === editingId)?.apiKey || '')}
                            className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-3 py-2 rounded-lg flex items-center justify-center transition-colors"
                            title="Copiar Chave"
                          >
                            <Copy size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={regenerateApiKey}
                            className="bg-red-100 hover:bg-red-200 text-red-700 px-3 py-2 rounded-lg flex items-center justify-center transition-colors"
                            title="Gerar Nova Chave"
                          >
                            <RefreshCw size={16} />
                          </button>
                        </div>
                        <p className="text-[10px] text-text-secondary mt-1">
                          Use esta chave no Header <code className="bg-page px-1 rounded">x-api-key</code> do n8n.
                        </p>
                      </div>
                    )}

                    <div>
                      <label className="input-label">Webhook URL (Onde enviar eventos)</label>
                      <input
                        type="url"
                        className="input-field font-mono text-sm"
                        placeholder="https://sua-automacao.com/webhook/..."
                        value={formData.webhookUrl}
                        onChange={e => setFormData({ ...formData, webhookUrl: e.target.value })}
                      />
                    </div>

                   {/* NOVO CAMPO DE SEGURANÇA COM BOTÕES */}
                    <div className="mt-4">
                      <label className="input-label flex items-center gap-1">
                        <Lock size={14} /> Token do n8n (Header Auth)
                      </label>
                      <div className="flex gap-2">
                          <input
                            type="text"
                            className="input-field font-mono text-sm flex-1"
                            placeholder="Ex: sf-token-123..."
                            value={formData.n8nWebhookToken}
                            onChange={e => setFormData({ ...formData, n8nWebhookToken: e.target.value })}
                          />
                          <button
                            type="button"
                            onClick={() => copyApiKey(formData.n8nWebhookToken || '')}
                            className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-3 py-2 rounded-lg flex items-center justify-center transition-colors"
                            title="Copiar Token"
                          >
                            <Copy size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={generateN8nToken}
                            className="bg-violet-100 hover:bg-violet-200 text-violet-700 px-3 py-2 rounded-lg flex items-center justify-center transition-colors"
                            title="Gerar Novo Token"
                          >
                            <RefreshCw size={16} />
                          </button>
                      </div>
                      <p className="text-[10px] text-text-secondary mt-1">
                        Crie uma credencial do tipo "Header Auth" no nó Webhook do n8n e coloque o valor aqui para que o Super Facilita Chat tenha permissão para se comunicar com ele.
                      </p>
                    </div>


                    {/* AGENTE DE IMPRESSÃO */}
                    <div className="pt-4 border-t border-slate-200 mt-4">
                      <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-2">
                        <Printer size={16} className="text-violet-600" /> Agente de Impressão Local
                      </h4>
                      <label className="input-label">Token da Máquina (Para o Windows)</label>
                      <div className="flex gap-2 mt-1">
                        <input
                          type="text"
                          readOnly
                          className="input-field font-mono text-xs bg-page/50 cursor-not-allowed text-text-secondary flex-1"
                          value={printerToken || 'Token não gerado nesta sessão'}
                        />
                        {printerToken ? (
                          <button
                            type="button"
                            onClick={() => copyApiKey(printerToken)}
                            className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-3 py-2 rounded-lg flex items-center justify-center transition-colors"
                            title="Copiar Token"
                          >
                            <Copy size={16} />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={generatePrinterToken}
                            disabled={isGeneratingPrinter}
                            className="bg-violet-100 hover:bg-violet-200 text-violet-700 px-3 py-2 rounded-lg flex items-center justify-center transition-colors text-sm font-bold min-w-[120px]"
                          >
                            {isGeneratingPrinter ? <Loader className="animate-spin" size={16} /> : 'Gerar Token'}
                          </button>
                        )}
                      </div>
                      <p className="text-[10px] text-text-secondary mt-1">
                        Copie este token e cole no aplicativo "Superfacilita Impressora" no computador do caixa.
                      </p>
                    </div>
                  </div>
                </div>
              )}
              {/* ================================================================= */}

            </form>

            <div className="p-5 border-t border-[var(--input-border)] flex justify-end gap-3 bg-page/30">
              <button onClick={() => setIsModalOpen(false)} className="btn-secondary">
                Cancelar
              </button>
              <button type="submit" form="tenant-form" disabled={isSaving} className="btn-primary min-w-[140px]">
                {isSaving ? <Loader className="animate-spin" size={18} /> : <><Save size={18} /> Salvar Bot</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL GERENCIADOR DE NÚMEROS */}
      {/* ========================================================= */}
      {isNumbersModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-surface w-full max-w-xl rounded-2xl shadow-2xl flex flex-col border border-[var(--input-border)] overflow-hidden max-h-[85vh]">
            <div className="p-5 border-b border-[var(--input-border)] flex justify-between items-center bg-page/50">
              <h2 className="text-lg font-bold text-text-primary flex items-center gap-2">
                <Smartphone size={20} className="text-[var(--saas-primary)]" /> Meus Números Conectados
              </h2>
              <button onClick={() => setIsNumbersModalOpen(false)} className="text-text-secondary hover:text-red-500 transition-colors">
                <X size={20} />
              </button>
            </div>
            <div className="p-5 overflow-y-auto">
              {allSessions.length === 0 ? (
                <p className="text-center text-text-secondary py-8 font-medium">Você ainda não conectou nenhum número.</p>
              ) : (
                <div className="space-y-3">
                  {allSessions.map(session => (
                    <div key={session.id} className="flex flex-col sm:flex-row sm:justify-between sm:items-center p-4 border border-[var(--input-border)] rounded-xl bg-page gap-4 hover:border-[var(--saas-primary)]/30 transition-colors">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-text-primary text-md">{session.name || 'WhatsApp Sem Nome'}</p>
                          {session.tenant ? (
                            <span className="text-[10px] bg-blue-100 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full font-bold">
                              Ativo: {session.tenant.name}
                            </span>
                          ) : (
                            <span className="text-[10px] bg-green-100 text-green-700 border border-green-200 px-2 py-0.5 rounded-full font-bold">
                              Livre para uso
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-mono text-text-secondary mt-1">Meta ID: {session.phoneNumberId}</p>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => handleRenameSession(session.id, session.name || '')} className="flex items-center gap-1.5 px-3 py-1.5 bg-surface border border-[var(--input-border)] rounded-lg text-text-secondary hover:text-[var(--saas-primary)] text-xs font-bold transition-colors">
                          <Edit size={14} /> Renomear
                        </button>
                        <button onClick={() => handleDeleteSession(session.id)} className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 rounded-lg text-red-600 hover:bg-red-100 transition-colors text-xs font-bold">
                          <Trash size={14} /> Excluir
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};