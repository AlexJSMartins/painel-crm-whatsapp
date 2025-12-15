import React, { useState, useEffect } from 'react';
import {
  Edit, Trash, Plus, X, Save, MessageSquare, Image, Mic, Video, FileText, Clock,
  ArrowUp, ArrowDown, AlertCircle, Loader, Zap, ChevronLeft, Settings, Paperclip
} from 'lucide-react';

const API_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3000';

// === TIPAGENS ===
type StepType = 'text' | 'image' | 'audio' | 'video' | 'document';

interface FunnelStep {
  id: string;
  type: StepType;
  content: string;
  delay: number;
}

interface TriggeredFunnel {
  id: string; // ID visual interno
  name: string; // Nome para identificar na lista (opcional, pode usar keywords)
  keywords: string; // "preço, valor, quanto custa"
  steps: FunnelStep[];
}

interface Product {
  id: string;
  name: string;
  description: string;
  keywords: string[];
  tenantId: string;
  salesFunnel?: any;
  triggeredFunnels?: any;
}

// === COMPONENTE PRINCIPAL ===
export const FunnelsPage: React.FC = () => {
  // Estados Gerais
  const [funnels, setFunnels] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Estados do Formulário Geral (Esquerda)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    keywords: '',
    tenantId: '',
  });

  // === ESTADOS DO EDITOR ===
  // Aba Ativa: 'main' (Fluxo Principal) ou 'triggers' (Gatilhos)
  const [activeTab, setActiveTab] = useState<'main' | 'triggers'>('main');

  // Estado: Fluxo Principal (Sequencial)
  const [mainSteps, setMainSteps] = useState<FunnelStep[]>([]);

  // Estado: Lista de Gatilhos
  const [triggeredFunnelsList, setTriggeredFunnelsList] = useState<TriggeredFunnel[]>([]);

  // Estado: ID do Gatilho que está sendo editado no momento (null se estiver vendo a lista)
  const [editingTriggerId, setEditingTriggerId] = useState<string | null>(null);

  // --- HELPERS DE CONVERSÃO ---

  const parseJsonToSteps = (json: any): FunnelStep[] => {
    if (!json) return [];
    let stepsSource = Array.isArray(json) && json[0]?.steps ? json[0].steps : (Array.isArray(json) ? json : []);

    return stepsSource.map((s: any) => ({
      id: Math.random().toString(36).substr(2, 9),
      type: s.type?.toLowerCase() || (s.actions?.[0]?.type?.toLowerCase() || 'text'),
      content: s.content || (s.actions?.[0]?.text_message || s.actions?.[0]?.image_url || ''),
      delay: typeof s.delayBefore === 'number' ? s.delayBefore / 1000 : (s.delaySeconds || 2)
    }));
  };

  const parseJsonToTriggers = (json: any): TriggeredFunnel[] => {
    if (!json || !Array.isArray(json)) return [];

    return json.map((t: any) => ({
      id: Math.random().toString(36).substr(2, 9),
      name: t.name || 'Gatilho Configurado',
      keywords: Array.isArray(t.trigger_keywords) ? t.trigger_keywords.join(', ') : '',
      steps: parseJsonToSteps(t.funnel || [])
    }));
  };

  // --- LÓGICA DE PASSOS (GENÉRICA) ---
  const getCurrentSteps = () => {
    if (activeTab === 'main') return mainSteps;
    if (activeTab === 'triggers' && editingTriggerId) {
      return triggeredFunnelsList.find(t => t.id === editingTriggerId)?.steps || [];
    }
    return [];
  };

  const updateCurrentSteps = (newSteps: FunnelStep[]) => {
    if (activeTab === 'main') {
      setMainSteps(newSteps);
    } else if (activeTab === 'triggers' && editingTriggerId) {
      setTriggeredFunnelsList(prev => prev.map(t =>
        t.id === editingTriggerId ? { ...t, steps: newSteps } : t
      ));
    }
  };

  const addStep = (type: StepType) => {
    const current = getCurrentSteps();
    updateCurrentSteps([...current, { id: Math.random().toString(36).substr(2, 9), type, content: '', delay: 2 }]);
  };

  const removeStep = (index: number) => {
    const newSteps = [...getCurrentSteps()];
    newSteps.splice(index, 1);
    updateCurrentSteps(newSteps);
  };

  const moveStep = (index: number, direction: 'up' | 'down') => {
    const steps = [...getCurrentSteps()];
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === steps.length - 1)) return;
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [steps[index], steps[targetIndex]] = [steps[targetIndex], steps[index]];
    updateCurrentSteps(steps);
  };

  const updateStepField = (index: number, field: keyof FunnelStep, value: any) => {
    const newSteps = [...getCurrentSteps()];
    newSteps[index] = { ...newSteps[index], [field]: value };
    updateCurrentSteps(newSteps);
  };
  
 
  // Agora usa updateStepField para garantir que atualiza o estado correto (Fluxo ou Gatilho)
  const handleFileUpload = async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;


    const formData = new FormData();
    formData.append('file', file);

    const steps = getCurrentSteps();
    const originalContent = steps[index].content;
    
    // Feedback visual
    updateStepField(index, 'content', 'Carregando mídia...'); 

    try {
      const token = localStorage.getItem('crm_token');
      
      // Rota genérica de upload no backend
      const response = await fetch(`${API_URL}/utils/upload`, { 
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}` 
        },
        body: formData
      });

      if (!response.ok) throw new Error("Falha no upload");

      const data = await response.json();
      // O backend deve retornar { url: 'https://...' }
      updateStepField(index, 'content', data.url); 

    } catch (error) {
      console.error(error);
      alert("Erro ao fazer upload.");
      updateStepField(index, 'content', originalContent); // Reverte
    }
  };


  // --- GERENCIAMENTO DE GATILHOS ---

  const addNewTrigger = () => {
    const newId = Math.random().toString(36).substr(2, 9);
    const newTrigger: TriggeredFunnel = {
      id: newId,
      name: 'Novo Gatilho',
      keywords: '',
      steps: []
    };
    setTriggeredFunnelsList([...triggeredFunnelsList, newTrigger]);
    setEditingTriggerId(newId);
  };

  const removeTrigger = (id: string) => {
    if (!window.confirm("Remover este gatilho?")) return;
    setTriggeredFunnelsList(prev => prev.filter(t => t.id !== id));
    if (editingTriggerId === id) setEditingTriggerId(null);
  };

  const updateTriggerInfo = (id: string, field: 'name' | 'keywords', value: string) => {
    setTriggeredFunnelsList(prev => prev.map(t => t.id === id ? { ...t, [field]: value } : t));
  };

  // --- AÇÕES DE API ---

  const fetchFunnels = async () => {
    setIsLoading(true);
    const token = localStorage.getItem('crm_token'); 

    try {
      const response = await fetch(`${API_URL}/product`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        }
      });

      if (response.status === 401) {
        console.error("Token expirado ou inválido");
        return;
      }

      if (response.ok) setFunnels(await response.json());
    } catch (error) {
      console.error("Erro ao buscar funis:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Tem certeza que deseja excluir este funil?")) return;
    const token = localStorage.getItem('crm_token'); 

    try {
      const response = await fetch(`${API_URL}/product/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error("Erro ao deletar");
      fetchFunnels();
    } catch (error) {
      alert("Erro ao excluir");
    }
  };

  const formatStepsForSave = (steps: FunnelStep[]) => {
    return steps.map((step, index) => ({
      step: index + 1,
      type: step.type,
      content: step.content,
      delayBefore: Number(step.delay) * 1000,
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    const formattedTriggers = triggeredFunnelsList.map(t => ({
      trigger_keywords: t.keywords.split(',').map(k => k.trim()).filter(k => k),
      funnel: formatStepsForSave(t.steps),
      name: t.name
    }));

    const payload = {
      name: formData.name,
      description: formData.description,
      tenantId: formData.tenantId,
      keywords: formData.keywords.split(',').map(k => k.trim()).filter(k => k),
      salesFunnel: formatStepsForSave(mainSteps),
      triggeredFunnels: formattedTriggers
    };

    if (!payload.tenantId || !payload.name) {
      alert("O Nome e o Tenant ID são obrigatórios.");
      return;
    }

    setIsSaving(true);
    const token = localStorage.getItem('crm_token'); 

    try {
      const url = editingId ? `${API_URL}/product/${editingId}` : `${API_URL}/product`;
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
        const errorData = await response.json();
        console.error("Erro validação Back-end:", errorData);
        alert(`Erro ao salvar: ${Array.isArray(errorData.message) ? errorData.message.join(', ') : errorData.message}`);
        throw new Error("Falha ao salvar");
      }

      setIsModalOpen(false);
      fetchFunnels();

    } catch (error) {
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  // --- MODAL CONTROLS ---

  const openNewModal = () => {
    setFormData({ name: '', description: '', keywords: '', tenantId: '' });
    setMainSteps([]);
    setTriggeredFunnelsList([]);
    setEditingId(null);
    setActiveTab('main');
    setIsModalOpen(true);
  };

  const openEditModal = (funnel: Product) => {
    setEditingId(funnel.id);
    setFormData({
      name: funnel.name,
      description: funnel.description || '',
      keywords: funnel.keywords.join(', '),
      tenantId: funnel.tenantId,
    });
    setMainSteps(parseJsonToSteps(funnel.salesFunnel));
    setTriggeredFunnelsList(parseJsonToTriggers(funnel.triggeredFunnels));
    setActiveTab('main');
    setIsModalOpen(true);
  };

  useEffect(() => { fetchFunnels(); }, []);

  const renderStepIcon = (type: StepType) => {
    switch (type) {
      case 'text': return <MessageSquare size={20} className="text-blue-500" />;
      case 'image': return <Image size={20} className="text-purple-500" />;
      case 'audio': return <Mic size={20} className="text-green-500" />;
      case 'video': return <Video size={20} className="text-red-500" />;
      case 'document': return <FileText size={20} className="text-orange-500" />;
      default: return <MessageSquare size={20} />;
    }
  };

  // --- SUB-COMPONENT: STEP LIST ---
  const renderStepList = (steps: FunnelStep[]) => (
    <div className="max-w-2xl mx-auto space-y-4 pb-20">
      {steps.length === 0 && (
        <div className="text-center py-10 text-slate-400 border-2 border-dashed border-slate-300 dark:border-white/10 rounded-xl">
          <MessageSquare size={48} className="mx-auto mb-2 opacity-20" />
          <p>Nenhum passo definido.</p>
          <p className="text-sm">Adicione uma mensagem abaixo.</p>
        </div>
      )}

      {steps.map((step, index) => (
        <div key={step.id} className="bg-white dark:bg-background-dark border border-gray-200 dark:border-white/5 rounded-xl p-4 shadow-sm group relative">
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center text-xs font-bold text-slate-500">
                {index + 1}
              </div>
              <div className="flex items-center gap-2 font-medium text-sm uppercase tracking-wide text-slate-600 dark:text-slate-300">
                {renderStepIcon(step.type)}
                {step.type === 'text' ? 'Mensagem de Texto' : `Envio de ${step.type}`}
              </div>
            </div>
            <div className="flex gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
              <button onClick={() => moveStep(index, 'up')} disabled={index === 0} className="p-1 hover:bg-slate-100 rounded disabled:opacity-30"><ArrowUp size={16} /></button>
              <button onClick={() => moveStep(index, 'down')} disabled={index === steps.length - 1} className="p-1 hover:bg-slate-100 rounded disabled:opacity-30"><ArrowDown size={16} /></button>
              <button onClick={() => removeStep(index)} className="p-1 text-red-400 hover:bg-red-50 rounded ml-2"><Trash size={16} /></button>
            </div>
          </div>

          <div className="space-y-3">
            {step.type === 'text' ? (
              <textarea
                className="w-full p-3 bg-slate-50 dark:bg-black/20 border border-gray-200 dark:border-white/5 rounded-lg text-sm focus:ring-1 focus:ring-primary outline-none resize-y min-h-[80px]"
                placeholder="Digite a mensagem do bot..."
                value={step.content}
                onChange={(e) => updateStepField(index, 'content', e.target.value)}
              />
            ) : (
              <div>
                
                <div className="flex items-center gap-2 mb-1">
                  <input type="text"
                    className="flex-1 p-2 bg-slate-50 dark:bg-black/20 border border-gray-200 dark:border-white/5 rounded-lg text-sm outline-none focus:ring-1 focus:ring-primary"
                    placeholder={`Cole a URL do ${step.type} ou use o botão ao lado`}
                    value={step.content}
                    onChange={(e) => updateStepField(index, 'content', e.target.value)}
                  />
                  
                  {/* BOTÃO DE UPLOAD */}
                  <label className="cursor-pointer p-2 bg-slate-200 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/20 rounded-lg text-slate-600 dark:text-slate-300 transition-colors tooltip" title="Carregar do dispositivo">
                    {step.content === 'Carregando mídia...' ? <Loader size={18} className="animate-spin" /> : <Paperclip size={18} />}
                    <input 
                      type="file" 
                      className="hidden" 
                      accept={step.type === 'image' ? "image/*" : step.type === 'video' ? "video/*" : step.type === 'audio' ? "audio/*" : "*/*"}
                      onChange={(e) => handleFileUpload(index, e)}
                      disabled={step.content === 'Carregando mídia...'}
                    />
                  </label>
                </div>
                

                {step.content && step.content !== 'Carregando mídia...' && (
                  <div className="flex items-center gap-2 mt-2 p-2 bg-green-50 dark:bg-green-900/10 rounded border border-green-100 dark:border-green-900/30">
                     <p className="text-xs text-green-600 dark:text-green-400 flex items-center gap-1 font-medium"><AlertCircle size={12} /> Mídia vinculada com sucesso</p>
                  </div>
                )}
              </div>
            )}
            <div className="flex items-center gap-2 pt-2 border-t border-dashed border-gray-100 dark:border-white/5">
              <Clock size={14} className="text-slate-400" />
              <span className="text-xs text-slate-500">Delay</span>
              <input type="number" min="0" className="w-16 p-1 text-center bg-slate-50 dark:bg-background-dark border rounded text-sm"
                value={step.delay} onChange={(e) => updateStepField(index, 'delay', parseFloat(e.target.value))} />
              <span className="text-xs text-slate-500">segundos</span>
            </div>
          </div>
        </div>
      ))}

      {/* FAB - Add Step */}
      <div className="flex justify-center mt-8 sticky bottom-4 z-20">
        <div className="bg-white dark:bg-background-dark border border-gray-200 dark:border-white/10 shadow-xl rounded-full px-4 py-2 flex gap-2 items-center">
          <span className="text-xs font-bold text-slate-400 uppercase mr-2">Adicionar:</span>
          {(['text', 'image', 'audio', 'video', 'document'] as StepType[]).map(t => (
            <button key={t} onClick={() => addStep(t)} className="p-2 hover:bg-slate-100 dark:hover:bg-white/10 rounded-full text-primary tooltip transition-colors" title={t}>
              {renderStepIcon(t)}
            </button>
          ))}
        </div>
      </div>

    </div>
  );

  return (
    <div className="p-6 lg:p-10 h-full overflow-y-auto bg-gray-50 dark:bg-background-dark text-slate-800 dark:text-white">
      <div className="flex justify-between items-center mb-8">
        <div><h1 className="text-3xl font-bold">Funis de Venda</h1></div>
        <button onClick={openNewModal} className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg"><Plus size={20} /> Novo Funil</button>
      </div>

      {isLoading ? <p>Carregando...</p> : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {funnels.map((funnel) => (
            <div key={funnel.id} className="bg-white dark:bg-background-dark border rounded-xl p-5 shadow-sm hover:shadow-md transition-all">
              <div className="flex justify-between items-start mb-3">
                <h3 className="font-bold text-lg truncate pr-2">{funnel.name}</h3>
                <div className="flex gap-2">
                  <button onClick={() => openEditModal(funnel)} className="text-blue-500 p-1 hover:bg-blue-50 rounded"><Edit size={18} /></button>
                  <button onClick={() => handleDelete(funnel.id)} className="text-red-500 p-1 hover:bg-red-50 rounded"><Trash size={18} /></button>
                </div>
              </div>
              <div className="flex gap-2 mb-4">
                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">Passos: {(Array.isArray(funnel.salesFunnel) ? funnel.salesFunnel.length : 0)}</span>
                <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">Gatilhos: {(Array.isArray(funnel.triggeredFunnels) ? funnel.triggeredFunnels.length : 0)}</span>
              </div>
              <div className="flex flex-wrap gap-2">{funnel.keywords.slice(0, 3).map((kw, i) => <span key={i} className="text-xs bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded">{kw}</span>)}</div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-background-dark w-full max-w-5xl h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden">

            {/* Header */}
            <div className="p-4 border-b flex justify-between items-center bg-white dark:bg-background-dark z-10">
              <h2 className="text-xl font-bold flex items-center gap-2">
                {editingId ? 'Editar Produto' : 'Novo Produto'}
                <span className="text-sm font-normal text-slate-400">| {formData.name || 'Sem nome'}</span>
              </h2>
              <button onClick={() => setIsModalOpen(false)}><X size={24} className="text-slate-400 hover:text-red-500" /></button>
            </div>

            <div className="flex flex-1 overflow-hidden">
              {/* Esq: Config */}
              <div className="w-80 p-6 border-r overflow-y-auto bg-gray-50 dark:bg-background-dark">
                <div className="flex items-center gap-2 mb-4 text-slate-700 dark:text-slate-300">
                  <Settings size={18} />
                  <h3 className="font-bold text-sm uppercase">Configurações Gerais</h3>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">NOME DO PRODUTO</label>
                    <input type="text" className="w-full rounded border p-2 text-sm bg-gray-50 dark:bg-background-dark"
                      value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">DESCRIÇÃO</label>
                    <textarea rows={3} className="w-full rounded border p-2 text-sm bg-gray-50 dark:bg-background-dark"
                      value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">PALAVRAS-CHAVE GLOBAIS</label>
                    <textarea rows={3} className="w-full rounded border p-2 text-sm bg-gray-50 dark:bg-background-dark" placeholder="ex: quero comprar, preço"
                      value={formData.keywords} onChange={e => setFormData({ ...formData, keywords: e.target.value })} />
                    <p className="text-[10px] text-slate-400 mt-1">Acionam o Funil Principal</p>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-yellow-600 mb-1">TENANT ID</label>
                    <input type="text" className="w-full rounded border border-yellow-200 bg-yellow-50 p-2 text-xs font-mono  dark:bg-background-dark"
                      value={formData.tenantId} onChange={e => setFormData({ ...formData, tenantId: e.target.value })} />
                  </div>
                </div>
              </div>

              {/* Dir: Editor */}
              <div className="flex-1 flex flex-col bg-slate-100 dark:bg-[#0d1a1a]">

                {/* TABS HEADER */}
                <div className="flex border-b border-gray-200 bg-white dark:bg-background-dark">
                  <button
                    onClick={() => { setActiveTab('main'); setEditingTriggerId(null); }}
                    className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 border-b-2 transition-colors ${activeTab === 'main' ? 'border-primary text-primary' : 'border-transparent text-slate-500'}`}
                  >
                    <MessageSquare size={16} /> Fluxo Principal
                  </button>
                  <button
                    onClick={() => setActiveTab('triggers')}
                    className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 border-b-2 transition-colors ${activeTab === 'triggers' ? 'border-primary text-primary' : 'border-transparent text-slate-500'}`}
                  >
                    <Zap size={16} /> Gatilhos Específicos
                  </button>
                </div>

                {/* CONTENT AREA */}
                <div className="flex-1 overflow-y-auto relative">

                  {/* VISUALIZAÇÃO DO FLUXO PRINCIPAL */}
                  {activeTab === 'main' && (
                    <div className="p-6">
                      <div className="bg-blue-50 text-blue-800 p-3 rounded-lg mb-4 text-xs flex items-center gap-2">
                        <AlertCircle size={14} />
                        Este fluxo será enviado sequencialmente quando o cliente mostrar interesse no produto.
                      </div>
                      {renderStepList(mainSteps)}
                    </div>
                  )}

                  {/* VISUALIZAÇÃO DE GATILHOS */}
                  {activeTab === 'triggers' && (
                    <div className="p-6">

                      {/* LISTA DE GATILHOS (Se não estiver editando um específico) */}
                      {!editingTriggerId && (
                        <div className="max-w-3xl mx-auto">
                          <div className="flex justify-between items-center mb-6">
                            <div>
                              <h3 className="font-bold text-lg">Gatilhos de Resposta</h3>
                              <p className="text-sm text-slate-500 dark:text-slate-300">Configure respostas específicas para palavras-chave isoladas.</p>
                            </div>
                            <button onClick={addNewTrigger} className="bg-primary text-white  px-3 py-1.5 rounded-lg text-sm flex items-center gap-1 hover:bg-primary/90">
                              <Plus size={16} /> Novo Gatilho
                            </button>
                          </div>

                          <div className="space-y-3 bg-white dark:bg-background-dark">
                            {triggeredFunnelsList.length === 0 && <p className="text-center text-slate-400 py-8">Nenhum gatilho configurado.</p>}

                            {triggeredFunnelsList.map((trigger) => (
                              <div key={trigger.id} className="bg-white dark:bg-background-dark border rounded-xl p-4 flex justify-between items-center hover:shadow-md transition-shadow">
                                <div>
                                  <div className="font-bold text-slate-700 dark:text-slate-300">{trigger.name || 'Gatilho sem nome'}</div>
                                  <div className="text-xs text-slate-500 dark:text-slate-300 mt-1">
                                    <span className="font-semibold">Ativa com:</span> {trigger.keywords || 'Nenhuma palavra definida'}
                                  </div>
                                  <div className="text-xs text-slate-400 dark:text-slate-500 mt-1">{trigger.steps.length} passos de resposta</div>
                                </div>
                                <div className="flex gap-2">
                                  <button onClick={() => setEditingTriggerId(trigger.id)} className="px-3 py-1.5 border border-primary/20 text-primary rounded hover:bg-primary/10 text-sm">Editar Fluxo</button>
                                  <button onClick={() => removeTrigger(trigger.id)} className="text-red-400 p-2 hover:bg-red-50 rounded"><Trash size={16} /></button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* EDITOR DE UM GATILHO ESPECÍFICO */}
                      {editingTriggerId && (
                        <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                          <button onClick={() => setEditingTriggerId(null)} className="mb-4 flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800">
                            <ChevronLeft size={16} /> Voltar para lista de gatilhos
                          </button>

                          {/* Configuração Local do Gatilho */}
                          <div className="bg-white dark:bg-background-dark p-4 rounded-xl border mb-6 shadow-sm">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <label className="block text-xs font-bold text-slate-500 mb-1">NOME DO GATILHO (INTERNO)</label>
                                <input type="text" className="w-full border rounded p-2 text-sm bg-purple-50 dark:bg-background-dark"
                                  value={triggeredFunnelsList.find(t => t.id === editingTriggerId)?.name}
                                  onChange={e => updateTriggerInfo(editingTriggerId, 'name', e.target.value)}
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-bold text-primary mb-1">PALAVRAS-CHAVE DE ATIVAÇÃO</label>
                                <input type="text" className="w-full border border-purple-200 bg-purple-50 dark:bg-background-dark rounded p-2 text-sm"
                                  placeholder="ex: garantia, funciona mesmo"
                                  value={triggeredFunnelsList.find(t => t.id === editingTriggerId)?.keywords}
                                  onChange={e => updateTriggerInfo(editingTriggerId, 'keywords', e.target.value)}
                                />
                              </div>
                            </div>
                          </div>

                          {/* Reutiliza o renderizador de passos, agora apontando para o gatilho atual */}
                          {renderStepList(getCurrentSteps())}
                        </div>
                      )}

                    </div>
                  )}
                </div>

              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t flex justify-end gap-3 bg-white dark:bg-background-dark">
              <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-lg text-slate-600 hover:bg-red-300 dark:hover:bg-red-400 ">Cancelar</button>
              <button onClick={handleSave} disabled={isSaving} className="flex items-center gap-2 px-6 py-2 rounded-lg bg-primary text-white hover:bg-primary/90 shadow-lg">
                {isSaving ? <Loader className="animate-spin" size={18} /> : <Save size={18} />} Salvar Tudo
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};