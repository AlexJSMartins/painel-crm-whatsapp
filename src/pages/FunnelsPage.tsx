// src/pages/FunnelsPage.tsx
import React, { useState, useEffect } from 'react';
import {
  Edit, Trash, Plus, X, Save, MessageSquare, Image, Mic, Video, FileText, Clock,
  ArrowUp, ArrowDown, AlertCircle, Loader, Zap, ChevronLeft, Settings, Paperclip, 
  MoreHorizontal, Search, Filter, ShoppingBag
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
  id: string;
  name: string;
  keywords: string;
  steps: FunnelStep[];
}

interface Product {
  id: string;
  name: string;
  keywords: string[];
}

interface Funnel {
  id: string;
  name: string;
  description: string;
  keywords: string[];
  tenantId: string;
  productId: string; // Relacionamento com Produto
  productName?: string; // Para exibição
  salesFunnel?: any;
  triggeredFunnels?: any;
}

// === COMPONENTE PRINCIPAL ===
export const FunnelsPage: React.FC = () => {
  // Estados Gerais
  const [funnels, setFunnels] = useState<Funnel[]>([]);
  const [products, setProducts] = useState<Product[]>([]); // Lista de produtos para o dropdown
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);

  // Estados do Formulário
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    keywords: '',
    productId: '', // Selecionado via Dropdown
  });

  // === ESTADOS DO EDITOR ===
  const [activeTab, setActiveTab] = useState<'main' | 'triggers'>('main');
  const [mainSteps, setMainSteps] = useState<FunnelStep[]>([]);
  const [triggeredFunnelsList, setTriggeredFunnelsList] = useState<TriggeredFunnel[]>([]);
  const [editingTriggerId, setEditingTriggerId] = useState<string | null>(null);

  // --- HELPERS ---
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

  // --- LÓGICA DE PASSOS ---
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

  // --- UPLOAD ---
  const handleFileUpload = async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    const steps = getCurrentSteps();
    const originalContent = steps[index].content;
    
    updateStepField(index, 'content', 'Carregando mídia...'); 

    try {
      const token = localStorage.getItem('crm_token');
      const response = await fetch(`${API_URL}/utils/upload`, { 
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      if (!response.ok) throw new Error("Falha no upload");

      const data = await response.json();
      updateStepField(index, 'content', data.url); 

    } catch (error) {
      console.error(error);
      alert("Erro ao fazer upload.");
      updateStepField(index, 'content', originalContent);
    }
  };

  // --- TRIGGERS ---
  const addNewTrigger = () => {
    const newId = Math.random().toString(36).substr(2, 9);
    setTriggeredFunnelsList([...triggeredFunnelsList, { id: newId, name: 'Novo Gatilho', keywords: '', steps: [] }]);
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

  // --- API ACTIONS ---
  
  // 1. Buscar Produtos (para o Dropdown)
  const fetchProducts = async () => {
    const token = localStorage.getItem('crm_token');
    if (!token) return;
    try {
        const response = await fetch(`${API_URL}/product`, { // Ajuste a rota se necessário
            method: 'GET',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` 
            }
        });
        if (response.ok) {
            const data = await response.json();
            setProducts(data);
        }
    } catch (error) {
        console.error("Erro ao buscar produtos:", error);
    }
  };

  // 2. Buscar Funis (OBS: Dependendo do seu backend, Funil e Produto podem ser a mesma entidade ou separadas. 
  // Vou assumir que você está salvando funis como uma entidade separada ou como parte do produto.
  // Se for parte do produto, essa rota busca produtos e extrai os funis.
  // Se for separado, busca na tabela de funis.
  // Ajuste a rota conforme seu backend. Vou usar /product assumindo que o funil é um atributo do produto por enquanto, mas com a interface ajustada).
  const fetchFunnels = async () => {
    setIsLoading(true);
    const token = localStorage.getItem('crm_token'); 
    try {
      const response = await fetch(`${API_URL}/product`, { // <--- AJUSTE A ROTA SE FOR DIFERENTE
        method: 'GET',
        headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
        }
      });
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
      await fetch(`${API_URL}/product/${id}`, { // <--- AJUSTE A ROTA
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchFunnels();
    } catch (error) { alert("Erro ao excluir"); }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('crm_token'); 

    if (!formData.productId) {
        alert("Selecione um produto para vincular este funil.");
        return;
    }

    const formatSteps = (s: FunnelStep[]) => s.map((step, index) => ({
      step: index + 1,
      type: step.type,
      content: step.content,
      delayBefore: Number(step.delay) * 1000,
    }));

    const payload = {
      name: formData.name, // Nome do Funil (pode ser diferente do produto)
      description: formData.description,
      productId: formData.productId, // VINCULA AO PRODUTO
      keywords: formData.keywords.split(',').map(k => k.trim()).filter(k => k),
      salesFunnel: formatSteps(mainSteps),
      triggeredFunnels: triggeredFunnelsList.map(t => ({
        trigger_keywords: t.keywords.split(',').map(k => k.trim()).filter(k => k),
        funnel: formatSteps(t.steps),
        name: t.name
      }))
    };

    setIsSaving(true);
    try {
      // Se o funil é salvo DENTRO do produto (atualiza o produto):
      const url = editingId ? `${API_URL}/product/${editingId}` : `${API_URL}/product`; // <--- AJUSTE SE FOR CRIAR FUNIL SEPARADO
      const method = editingId ? 'PATCH' : 'POST';

      // SE o backend espera atualizar o produto com o novo funil:
      // Se você está criando um NOVO funil vinculado a um produto, talvez a rota seja POST /funnel
      // Vou manter a lógica de atualizar o produto com os dados do funil por enquanto.

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error("Falha ao salvar");

      setIsModalOpen(false);
      fetchFunnels();
    } catch (error) {
      console.error(error);
      alert("Erro ao salvar funil.");
    } finally {
      setIsSaving(false);
    }
  };

  // --- MODAL HELPERS ---
  const openNewModal = () => {
    setFormData({ name: '', description: '', keywords: '', productId: '' });
    setMainSteps([]);
    setTriggeredFunnelsList([]);
    setEditingId(null);
    setActiveTab('main');
    setIsModalOpen(true);
    
    // Se tiver apenas um produto, pré-seleciona
    if (products.length === 1) {
        setFormData(prev => ({ ...prev, productId: products[0].id }));
    }
  };

  const openEditModal = (funnel: Funnel) => {
    setEditingId(funnel.id);
    setFormData({
      name: funnel.name,
      description: funnel.description || '',
      keywords: funnel.keywords.join(', '),
      productId: funnel.productId || funnel.id, // Fallback se for o mesmo ID
    });
    setMainSteps(parseJsonToSteps(funnel.salesFunnel));
    setTriggeredFunnelsList(parseJsonToTriggers(funnel.triggeredFunnels));
    setActiveTab('main');
    setIsModalOpen(true);
  };

  useEffect(() => { 
      fetchProducts();
      fetchFunnels(); 
  }, []);

  // --- FILTRO ---
  const filteredFunnels = funnels.filter(f => 
    f.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    f.keywords.some(k => k.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const renderStepIcon = (type: StepType) => {
    switch (type) {
      case 'text': return <MessageSquare size={18} className="text-blue-500" />;
      case 'image': return <Image size={18} className="text-purple-500" />;
      case 'audio': return <Mic size={18} className="text-green-500" />;
      case 'video': return <Video size={18} className="text-red-500" />;
      case 'document': return <FileText size={18} className="text-orange-500" />;
      default: return <MessageSquare size={18} />;
    }
  };

  // --- COMPONENT: STEP LIST ---
  const renderStepList = (steps: FunnelStep[]) => (
    <div className="max-w-3xl mx-auto space-y-0 pb-24 relative">
      {/* Linha vertical conectora (Timeline) */}
      {steps.length > 0 && (
        <div className="absolute left-[27px] top-6 bottom-6 w-0.5 bg-border z-0"></div>
      )}

      {steps.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-text-secondary border-2 border-dashed border-border rounded-xl bg-surface/50">
          <div className="bg-page p-4 rounded-full mb-3">
             <MessageSquare size={32} className="opacity-30" />
          </div>
          <p className="font-medium">O fluxo está vazio.</p>
          <p className="text-sm opacity-70">Adicione a primeira mensagem abaixo.</p>
        </div>
      )}

      {steps.map((step, index) => (
        <div key={step.id} className="relative group animate-in fade-in slide-in-from-bottom-2 duration-300 mb-6">
          
          <div className="flex gap-4">
             {/* Indicador Numérico */}
             <div className="shrink-0 z-10">
                <div className="w-14 h-14 rounded-full bg-surface border-2 border-border flex items-center justify-center text-sm font-bold text-text-secondary shadow-sm">
                   {index + 1}
                </div>
             </div>

             {/* Card do Conteúdo */}
             <div className="flex-1 bg-surface border border-border rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow relative">
                
                {/* Arrow (Triângulo CSS) */}
                <div className="absolute top-6 -left-2 w-4 h-4 bg-surface border-l border-t border-border transform -rotate-45"></div>

                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center gap-2 font-semibold text-sm uppercase tracking-wide text-text-secondary">
                    {renderStepIcon(step.type)}
                    <span className="text-xs">
                      {step.type === 'text' ? 'Texto' : step.type === 'image' ? 'Imagem' : step.type === 'audio' ? 'Áudio' : step.type === 'video' ? 'Vídeo' : 'Arquivo'}
                    </span>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => moveStep(index, 'up')} disabled={index === 0} className="p-1.5 hover:bg-page rounded text-text-secondary disabled:opacity-30"><ArrowUp size={14} /></button>
                    <button onClick={() => moveStep(index, 'down')} disabled={index === steps.length - 1} className="p-1.5 hover:bg-page rounded text-text-secondary disabled:opacity-30"><ArrowDown size={14} /></button>
                    <button onClick={() => removeStep(index)} className="p-1.5 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded ml-1"><Trash size={14} /></button>
                  </div>
                </div>

                <div className="space-y-3">
                  {step.type === 'text' ? (
                    <textarea
                      className="w-full p-3 bg-page border border-border rounded-lg text-sm text-text-primary focus:ring-2 focus:ring-saas-blue/20 outline-none resize-y min-h-[80px]"
                      placeholder="Olá! Como posso ajudar você hoje?"
                      value={step.content}
                      onChange={(e) => updateStepField(index, 'content', e.target.value)}
                    />
                  ) : (
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <input type="text"
                          className="flex-1 p-2 bg-page border border-border rounded-lg text-sm text-text-primary outline-none focus:ring-1 focus:ring-saas-blue"
                          placeholder="https://..."
                          value={step.content}
                          onChange={(e) => updateStepField(index, 'content', e.target.value)}
                        />
                        <label className="cursor-pointer p-2 bg-page hover:bg-border rounded-lg text-text-secondary transition-colors tooltip border border-border" title="Upload">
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
                        <div className="flex items-center gap-2 p-2 bg-green-50 dark:bg-green-900/10 rounded border border-green-100 dark:border-green-900/30 text-xs text-green-600 dark:text-green-400">
                            <AlertCircle size={12} /> Mídia anexada
                        </div>
                      )}
                    </div>
                  )}
                  
                  <div className="flex items-center gap-2 pt-2 border-t border-dashed border-border">
                    <Clock size={14} className="text-text-secondary" />
                    <span className="text-xs text-text-secondary">Aguardar</span>
                    <input type="number" min="0" className="w-14 p-1 text-center bg-page border border-border rounded text-xs font-bold text-text-primary focus:outline-none"
                      value={step.delay} onChange={(e) => updateStepField(index, 'delay', parseFloat(e.target.value))} />
                    <span className="text-xs text-text-secondary">segundos antes de enviar</span>
                  </div>
                </div>
             </div>
          </div>
        </div>
      ))}

      {/* Floating Action Bar */}
      <div className="flex justify-center mt-4 sticky bottom-6 z-20">
        <div className="bg-surface/90 backdrop-blur-md border border-border shadow-2xl rounded-full px-2 py-1.5 flex gap-1 items-center animate-in slide-in-from-bottom-6">
          <span className="text-[10px] font-bold text-text-secondary uppercase px-2">Adicionar:</span>
          {(['text', 'image', 'audio', 'video', 'document'] as StepType[]).map(t => (
            <button key={t} onClick={() => addStep(t)} 
                className="p-2.5 hover:bg-page hover:scale-110 rounded-full text-text-secondary hover:text-saas-blue transition-all relative group">
              {renderStepIcon(t)}
              <span className="absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-1 bg-black text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none capitalize shadow-lg">
                  {t}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-6 lg:p-10 h-full overflow-y-auto bg-page text-text-primary transition-colors duration-200">
      
      {/* Header da Página */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
            <h1 className="text-3xl font-black text-text-primary tracking-tight">Funis de Venda</h1>
            <p className="text-text-secondary mt-1">Crie fluxos automáticos e gatilhos de resposta.</p>
        </div>
        <button onClick={openNewModal} className="flex items-center gap-2 bg-saas-blue hover:bg-saas-blue/90 text-white px-5 py-2.5 rounded-xl shadow-lg shadow-saas-blue/20 transition-all active:scale-95 font-medium">
            <Plus size={20} /> Novo Funil
        </button>
      </div>

      {/* Barra de Pesquisa */}
      <div className="mb-6 flex gap-3">
         <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" size={18} />
            <input 
              type="text" 
              placeholder="Buscar funil..." 
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-surface text-text-primary focus:ring-2 focus:ring-saas-blue/50 outline-none transition-all placeholder-text-secondary/50"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
         </div>
         <button className="px-4 py-2.5 bg-surface border border-border rounded-xl text-text-secondary hover:text-text-primary hover:bg-page transition-colors flex items-center gap-2">
            <Filter size={18} /> <span className="hidden sm:inline">Filtros</span>
         </button>
      </div>

      {/* Grid de Funis */}
      {isLoading ? (
        <div className="flex justify-center py-20"><Loader className="animate-spin text-saas-blue" size={32} /></div>
      ) : filteredFunnels.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-border rounded-3xl bg-surface/50">
            <Settings size={48} className="mx-auto text-text-secondary opacity-30 mb-4" />
            <h3 className="text-lg font-bold text-text-primary">Nenhum funil encontrado</h3>
            <p className="text-text-secondary max-w-md mx-auto mt-2">
                {searchTerm ? 'Tente buscar com outros termos.' : 'Comece criando um funil para automatizar o atendimento.'}
            </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredFunnels.map((funnel) => (
            <div key={funnel.id} className="bg-surface border border-border rounded-2xl p-5 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-saas-blue opacity-0 group-hover:opacity-100 transition-opacity"></div>
              
              <div className="flex justify-between items-start mb-3 pl-2">
                <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-lg text-text-primary truncate">{funnel.name}</h3>
                    <p className="text-xs text-text-secondary truncate mt-0.5">{funnel.description || 'Sem descrição'}</p>
                </div>
                
                {/* Menu de Ações (Dropdown) */}
                <div className="relative ml-2">
                    <button 
                        onClick={() => setMenuOpenId(menuOpenId === funnel.id ? null : funnel.id)}
                        className="p-1.5 hover:bg-page rounded-lg text-text-secondary transition-colors"
                    >
                        <MoreHorizontal size={20} />
                    </button>
                    
                    {menuOpenId === funnel.id && (
                        <>
                            <div className="fixed inset-0 z-10" onClick={() => setMenuOpenId(null)}></div>
                            <div className="absolute right-0 top-8 w-32 bg-surface border border-border shadow-xl rounded-lg z-20 overflow-hidden animate-in fade-in zoom-in-95">
                                <button 
                                    onClick={() => { openEditModal(funnel); setMenuOpenId(null); }}
                                    className="w-full text-left px-4 py-2 text-sm text-text-primary hover:bg-page flex items-center gap-2"
                                >
                                    <Edit size={14} /> Editar
                                </button>
                                <button 
                                    onClick={() => { handleDelete(funnel.id); setMenuOpenId(null); }}
                                    className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2"
                                >
                                    <Trash size={14} /> Excluir
                                </button>
                            </div>
                        </>
                    )}
                </div>
              </div>

              <div className="flex gap-2 mb-4 pl-2">
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 text-xs font-medium">
                    <MessageSquare size={12} />
                    {Array.isArray(funnel.salesFunnel) ? funnel.salesFunnel.length : 0} Passos
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 text-xs font-medium">
                    <Zap size={12} />
                    {Array.isArray(funnel.triggeredFunnels) ? funnel.triggeredFunnels.length : 0} Gatilhos
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 pl-2">
                  {funnel.keywords.slice(0, 3).map((kw, i) => (
                      <span key={i} className="text-[10px] bg-page border border-border text-text-secondary px-2 py-0.5 rounded-full">
                          #{kw}
                      </span>
                  ))}
                  {funnel.keywords.length > 3 && <span className="text-[10px] text-text-secondary px-1">+{funnel.keywords.length - 3}</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* --- MODAL DE EDIÇÃO --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-page w-full max-w-6xl h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-border">

            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-border flex justify-between items-center bg-surface shrink-0">
              <div className="flex items-center gap-3">
                 <div className="p-2 bg-saas-blue/10 rounded-lg text-saas-blue">
                    {editingId ? <Settings size={20} /> : <Plus size={20} />}
                 </div>
                 <div>
                    <h2 className="text-lg font-bold text-text-primary">{editingId ? 'Editar Funil' : 'Novo Funil'}</h2>
                    <p className="text-xs text-text-secondary">Configure a automação para este produto.</p>
                 </div>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-text-secondary hover:text-red-500 hover:bg-page rounded-lg transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="flex flex-1 overflow-hidden">
              
              {/* SIDEBAR ESQUERDA: Configurações */}
              <div className="w-80 p-6 border-r border-border overflow-y-auto bg-surface hidden md:block">
                <h3 className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-4">Dados do Produto</h3>
                <div className="space-y-5">
                  
                  {/* --- SELEÇÃO DE PRODUTO --- */}
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-1.5 flex items-center gap-1.5">
                        <ShoppingBag size={14} className="text-saas-blue" /> Produto Vinculado
                    </label>
                    <div className="relative">
                        <select 
                            className="w-full rounded-lg border border-border p-2.5 text-sm bg-page text-text-primary focus:ring-2 focus:ring-saas-blue/50 outline-none transition-all appearance-none cursor-pointer"
                            value={formData.productId}
                            onChange={e => {
                                const prod = products.find(p => p.id === e.target.value);
                                setFormData({
                                    ...formData, 
                                    productId: e.target.value,
                                    // Se estiver criando, puxa o nome e keywords do produto pra facilitar
                                    name: !editingId && prod ? prod.name : formData.name,
                                    keywords: !editingId && prod ? prod.keywords.join(', ') : formData.keywords
                                });
                            }}
                        >
                            <option value="" disabled>Selecione um produto...</option>
                            {products.map(prod => (
                                <option key={prod.id} value={prod.id}>{prod.name}</option>
                            ))}
                        </select>
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-text-secondary">
                            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                        </div>
                    </div>
                    {products.length === 0 && (
                        <p className="text-xs text-red-500 mt-1">Crie um produto primeiro.</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-1.5">Nome do Funil</label>
                    <input type="text" className="w-full rounded-lg border border-border p-2.5 text-sm bg-page text-text-primary focus:ring-2 focus:ring-saas-blue/50 outline-none transition-all"
                      placeholder="Ex: Funil Mentoria"
                      value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-1.5">Descrição (Interna)</label>
                    <textarea rows={3} className="w-full rounded-lg border border-border p-2.5 text-sm bg-page text-text-primary focus:ring-2 focus:ring-saas-blue/50 outline-none resize-none"
                      placeholder="Notas sobre este funil..."
                      value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-1.5">Palavras-chave (Start)</label>
                    <div className="relative">
                        <textarea rows={3} className="w-full rounded-lg border border-border p-2.5 text-sm bg-page text-text-primary focus:ring-2 focus:ring-saas-blue/50 outline-none resize-none" 
                        placeholder="ex: comprar mentoria, preço, valor"
                        value={formData.keywords} onChange={e => setFormData({ ...formData, keywords: e.target.value })} />
                    </div>
                    <p className="text-[10px] text-text-secondary mt-1.5 leading-relaxed">
                        Estas palavras ativam este funil específico.
                    </p>
                  </div>
                </div>
              </div>

              {/* ÁREA DIREITA: Editor de Fluxo */}
              <div className="flex-1 flex flex-col bg-page relative">

                {/* Tabs de Navegação */}
                <div className="flex border-b border-border bg-surface">
                  <button
                    onClick={() => { setActiveTab('main'); setEditingTriggerId(null); }}
                    className={`flex-1 py-4 text-sm font-medium flex items-center justify-center gap-2 border-b-2 transition-colors relative ${activeTab === 'main' ? 'border-saas-blue text-saas-blue bg-saas-blue/5' : 'border-transparent text-text-secondary hover:text-text-primary hover:bg-page'}`}
                  >
                    <MessageSquare size={18} /> Fluxo Principal
                    {activeTab === 'main' && <span className="absolute bottom-0 w-full h-0.5 bg-saas-blue"></span>}
                  </button>
                  <button
                    onClick={() => setActiveTab('triggers')}
                    className={`flex-1 py-4 text-sm font-medium flex items-center justify-center gap-2 border-b-2 transition-colors relative ${activeTab === 'triggers' ? 'border-saas-blue text-saas-blue bg-saas-blue/5' : 'border-transparent text-text-secondary hover:text-text-primary hover:bg-page'}`}
                  >
                    <Zap size={18} /> Gatilhos Específicos
                    {activeTab === 'triggers' && <span className="absolute bottom-0 w-full h-0.5 bg-saas-blue"></span>}
                  </button>
                </div>

                {/* Conteúdo das Tabs */}
                <div className="flex-1 overflow-y-auto relative scrollbar-thin scrollbar-thumb-border">

                  {/* TAB 1: Fluxo Principal */}
                  {activeTab === 'main' && (
                    <div className="p-6">
                      <div className="bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 p-4 rounded-xl mb-6 text-sm flex items-start gap-3 border border-blue-100 dark:border-blue-900/30">
                        <AlertCircle size={18} className="shrink-0 mt-0.5" />
                        <div>
                            <p className="font-bold">Como funciona o Fluxo Principal?</p>
                            <p className="opacity-90 mt-1">Este é o funil padrão. Ele será enviado passo-a-passo quando o cliente demonstrar interesse inicial usando as palavras-chave globais.</p>
                        </div>
                      </div>
                      {renderStepList(mainSteps)}
                    </div>
                  )}

                  {/* TAB 2: Gatilhos */}
                  {activeTab === 'triggers' && (
                    <div className="p-6 h-full flex flex-col">

                      {/* LISTA DE GATILHOS */}
                      {!editingTriggerId && (
                        <div className="max-w-4xl mx-auto w-full">
                          <div className="flex justify-between items-center mb-6">
                            <div>
                              <h3 className="font-bold text-lg text-text-primary">Respostas Inteligentes</h3>
                              <p className="text-sm text-text-secondary">Configure o bot para responder dúvidas específicas a qualquer momento.</p>
                            </div>
                            <button onClick={addNewTrigger} className="bg-saas-blue text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2 hover:bg-saas-blue/90 shadow-lg shadow-saas-blue/20">
                              <Plus size={16} /> Novo Gatilho
                            </button>
                          </div>

                          <div className="grid gap-3">
                            {triggeredFunnelsList.length === 0 && (
                                <div className="text-center py-12 border-2 border-dashed border-border rounded-xl">
                                    <Zap size={32} className="mx-auto text-text-secondary opacity-30 mb-2" />
                                    <p className="text-text-secondary">Nenhum gatilho configurado.</p>
                                </div>
                            )}

                            {triggeredFunnelsList.map((trigger) => (
                              <div key={trigger.id} className="bg-surface border border-border rounded-xl p-4 flex justify-between items-center hover:border-saas-blue/50 transition-colors group">
                                <div>
                                  <div className="font-bold text-text-primary flex items-center gap-2">
                                    <Zap size={14} className="text-amber-500 fill-amber-500" />
                                    {trigger.name || 'Gatilho sem nome'}
                                  </div>
                                  <div className="text-xs text-text-secondary mt-1.5 flex items-center gap-2">
                                    <span className="font-semibold bg-page px-1.5 py-0.5 rounded border border-border">Se disser:</span> 
                                    <span className="italic">{trigger.keywords || '...'}</span>
                                  </div>
                                </div>
                                <div className="flex gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                                  <button onClick={() => setEditingTriggerId(trigger.id)} className="px-4 py-1.5 bg-page hover:bg-border text-text-primary rounded-lg text-xs font-bold transition-colors">Editar</button>
                                  <button onClick={() => removeTrigger(trigger.id)} className="p-1.5 text-text-secondary hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"><Trash size={16} /></button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* EDITOR DE GATILHO INDIVIDUAL */}
                      {editingTriggerId && (
                        <div className="animate-in slide-in-from-right-8 duration-300 h-full flex flex-col">
                          <button onClick={() => setEditingTriggerId(null)} className="mb-4 flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary w-fit px-2 py-1 rounded hover:bg-surface">
                            <ChevronLeft size={16} /> Voltar para lista
                          </button>

                          {/* Configurações do Gatilho */}
                          <div className="bg-surface p-5 rounded-xl border border-border mb-6 shadow-sm">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                              <div>
                                <label className="block text-xs font-bold text-text-secondary mb-1.5 uppercase">Nome Interno</label>
                                <input type="text" className="w-full border border-border rounded-lg p-2.5 text-sm bg-page text-text-primary outline-none focus:border-saas-blue"
                                  value={triggeredFunnelsList.find(t => t.id === editingTriggerId)?.name}
                                  onChange={e => updateTriggerInfo(editingTriggerId, 'name', e.target.value)}
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-bold text-saas-blue mb-1.5 uppercase flex items-center gap-1"><Zap size={12}/> Palavras-Chave</label>
                                <input type="text" className="w-full border border-saas-blue/30 bg-saas-blue/5 rounded-lg p-2.5 text-sm text-text-primary outline-none focus:ring-1 focus:ring-saas-blue"
                                  placeholder="ex: garantia, funciona mesmo"
                                  value={triggeredFunnelsList.find(t => t.id === editingTriggerId)?.keywords}
                                  onChange={e => updateTriggerInfo(editingTriggerId, 'keywords', e.target.value)}
                                />
                              </div>
                            </div>
                          </div>

                          {/* Editor de Passos (Reutilizado) */}
                          <div className="flex-1 overflow-y-auto -mx-6 px-6">
                             {renderStepList(getCurrentSteps())}
                          </div>
                        </div>
                      )}

                    </div>
                  )}
                </div>

              </div>
            </div>

            {/* Footer Fixo */}
            <div className="p-4 border-t border-border bg-surface flex justify-end gap-3 shrink-0 z-20">
              <button onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl text-text-secondary hover:bg-page transition-colors font-medium text-sm">Cancelar</button>
              <button onClick={handleSave} disabled={isSaving} className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-saas-blue text-white hover:bg-saas-blue/90 shadow-lg shadow-saas-blue/20 font-medium text-sm active:scale-95 transition-all disabled:opacity-70 disabled:cursor-not-allowed">
                {isSaving ? <Loader className="animate-spin" size={18} /> : <Save size={18} />} 
                {isSaving ? 'Salvando...' : 'Salvar Alterações'}
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};