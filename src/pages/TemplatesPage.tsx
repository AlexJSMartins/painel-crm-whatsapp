// frontend/src/pages/TemplatesPage.tsx
import React, { useState, useEffect } from 'react';
import {
    Plus, RefreshCw, Trash2, Send, CheckCircle, XCircle, Clock, AlertTriangle,
    FileText, Layout, X, Loader, MessageSquare,
    Image as ImageIcon, Video, FileCheck, PlusCircle, Lightbulb, ArrowRight
} from 'lucide-react';
import api from '../services/api';
import { toast } from '../ui/use-toast';
import { socket } from '../socket';

// --- TIPOS ---
interface Template {
    id: string;
    name: string;
    category: string;
    language: string;
    status: 'DRAFT' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'PAUSED';
    components: any[];
}

// ============================================================================
// MODELOS PRÉ-APROVADOS (EXEMPLOS PARA O LEAD)
// ============================================================================
const PRE_APPROVED_TEMPLATES = [
    {
        name: 'oferta_especial',
        category: 'MARKETING',
        language: 'pt_BR',
        headerType: 'TEXT',
        headerText: '🔥 OFERTA EXCLUSIVA',
        bodyText: 'Olá {{1}}! Separamos um desconto imperdível para você em nossa loja. \n\nClique no botão abaixo para garantir sua vaga antes que acabe.',
        footerText: 'Válido por apenas 24h',
        buttons: [{ type: 'URL', text: 'Garantir Desconto', value: 'https://seulink.com' }]
    },
    {
        name: 'cobranca_pix',
        category: 'UTILITY',
        language: 'pt_BR',
        headerType: 'TEXT',
        headerText: '💳 Pagamento Pendente',
        bodyText: 'Olá {{1}}! Seu pedido está quase confirmado. \n\nCopie o código PIX abaixo para finalizar a compra:\n\n{{2}}\n\nApós o pagamento, seu acesso será liberado imediatamente.',
        footerText: 'Equipe de Vendas',
        buttons: [{ type: 'QUICK_REPLY', text: 'Já paguei!', value: '' }]
    },
    {
        name: 'boas_vindas_atendimento',
        category: 'MARKETING',
        language: 'pt_BR',
        headerType: 'IMAGE',
        headerText: '',
        bodyText: 'Olá {{1}}! Que bom ter você por aqui. \n\nSomos especialistas em acelerar os resultados do seu negócio. Como posso te ajudar hoje?',
        footerText: 'Atendimento Rápido',
        buttons: [
            { type: 'QUICK_REPLY', text: 'Falar com Atendente', value: '' },
            { type: 'QUICK_REPLY', text: 'Ver Produtos', value: '' }
        ]
    }
];

export const TemplatesPage: React.FC = () => {
    const [templates, setTemplates] = useState<Template[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false); 
    const [actionLoading, setActionLoading] = useState<string | null>(null); 
    
    // --- ESTADO DAS ABAS ---
    const [activeTab, setActiveTab] = useState<'mine' | 'examples'>('mine');

    // --- FORMULÁRIO ---
    const [formData, setFormData] = useState({
        name: '',
        category: 'MARKETING',
        language: 'pt_BR',
        headerType: 'TEXT', 
        headerText: '',
        bodyText: '',
        footerText: '',
        buttons: [{ type: 'NONE', text: '', value: '' }] 
    });

    const fetchTemplates = async () => {
        try {
            const res = await api.get('/templates');
            setTemplates(res.data);
        } catch (error) {
            console.error("Erro ao buscar templates", error);
            toast({ title: "Erro", description: "Não foi possível carregar os templates.", variant: "destructive" });
        }
    };

    useEffect(() => { fetchTemplates(); }, []);

    // --- ESCUTA ATUALIZAÇÕES DO WEBSOCKET ---
    useEffect(() => {
        const handleTemplateUpdate = (updatedTemplate: any) => {
            fetchTemplates(); 
            const templateExists = templates.find(t => t.id === updatedTemplate.id);
            if (templateExists && updatedTemplate.status === 'APPROVED') {
                toast({ 
                    title: "Template Aprovado!", 
                    description: `O modelo "${updatedTemplate.name}" foi aprovado pela Meta.`,
                    className: "bg-green-600 text-white border-none"
                });
            }
        };

        socket.on('template:update', handleTemplateUpdate);
        return () => {
            socket.off('template:update', handleTemplateUpdate);
        };
    }, [templates]); 

    
    const resetForm = () => {
        setFormData({
            name: '', category: 'MARKETING', language: 'pt_BR',
            headerType: 'TEXT', headerText: '', bodyText: '', footerText: '',
            buttons: [{ type: 'NONE', text: '', value: '' }]
        });
    };

    // --- FUNÇÃO PARA USAR UM MODELO PRONTO ---
    const handleUseExample = (example: any) => {
        // Ajusta o array de botões para garantir que a interface leia corretamente
        const formattedButtons = example.buttons.length > 0 
            ? example.buttons 
            : [{ type: 'NONE', text: '', value: '' }];
            
        setFormData({
            name: example.name,
            category: example.category,
            language: example.language,
            headerType: example.headerType,
            headerText: example.headerText,
            bodyText: example.bodyText,
            footerText: example.footerText,
            buttons: formattedButtons
        });
        setIsModalOpen(true);
    };

    // --- FUNÇÕES PARA GERENCIAR BOTÕES ---
    const handleButtonChange = (index: number, field: string, val: string) => {
        const newButtons = [...formData.buttons];
        newButtons[index] = { ...newButtons[index], [field]: val };
        
        if (field === 'type' && val === 'NONE') {
            newButtons[index].text = '';
            newButtons[index].value = '';
        }
        
        setFormData({ ...formData, buttons: newButtons });
    };

    const handleAddButton = () => {
        if (formData.buttons.length < 3) {
            setFormData({ ...formData, buttons: [...formData.buttons, { type: 'QUICK_REPLY', text: '', value: '' }] });
        }
    };

    const handleRemoveButton = (index: number) => {
        const newButtons = [...formData.buttons];
        newButtons.splice(index, 1);
        if (newButtons.length === 0) {
            newButtons.push({ type: 'NONE', text: '', value: '' });
        }
        setFormData({ ...formData, buttons: newButtons });
    };

    const buildComponents = () => {
        const components: any[] = [];

        if (formData.headerType === 'TEXT' && formData.headerText) {
            components.push({ 
                type: 'HEADER', 
                format: 'TEXT', 
                text: formData.headerText,
                example: formData.headerText.includes('{{1}}') ? { header_text: [["Exemplo"]] } : undefined
            });
        } else if (['IMAGE', 'VIDEO', 'DOCUMENT'].includes(formData.headerType)) {
            components.push({ type: 'HEADER', format: formData.headerType });
        }

        const bodyVars = (formData.bodyText.match(/{{[0-9]+}}/g) || []).length;
        const bodyComponent: any = { type: 'BODY', text: formData.bodyText };
        if (bodyVars > 0) {
            bodyComponent.example = { body_text: [Array(bodyVars).fill("Exemplo")] };
        }
        components.push(bodyComponent);

        if (formData.footerText) {
            components.push({ type: 'FOOTER', text: formData.footerText });
        }

        const validButtons = formData.buttons.filter(b => b.type !== 'NONE' && b.text.trim() !== '');
        if (validButtons.length > 0) {
            const mappedButtons = validButtons.map(b => {
                const btn: any = { type: b.type, text: b.text };
                if (b.type === 'URL') btn.url = b.value;
                if (b.type === 'PHONE_NUMBER') btn.phone_number = b.value;
                return btn;
            });
            components.push({ type: 'BUTTONS', buttons: mappedButtons });
        }

        return components;
    };

    const handleCreate = async () => {
        const cleanName = formData.name.toLowerCase().trim().replace(/\s+/g, '_');
        if (!cleanName || !formData.bodyText) {
            return toast({ title: "Erro", description: "Nome e Corpo são obrigatórios.", variant: "destructive" });
        }

        setIsLoading(true);
        try {
            const components = buildComponents();
            await api.post('/templates', {
                name: cleanName,
                category: formData.category,
                language: formData.language,
                components
            });

            toast({ 
                title: "Sucesso!", 
                description: "Template criado com sucesso.", 
                className: "bg-green-600 text-white border-none" 
            });
            
            setIsModalOpen(false);
            setActiveTab('mine'); // Volta para a aba principal
            fetchTemplates();
            resetForm();
        } catch (error: any) {
            toast({ 
                title: "Erro", 
                description: error.response?.data?.message || "Erro ao criar template.", 
                variant: "destructive" 
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleAction = async (id: string, action: 'submit' | 'sync' | 'delete') => {
        if (action === 'delete' && !confirm("Excluir modelo?")) return;
        
        setActionLoading(id + action);
        try {
            if (action === 'delete') {
                await api.delete(`/templates/${id}`);
            } else {
                await api.post(`/templates/${id}/${action}`);
            }
            
            toast({ 
                title: "Ação realizada!", 
                description: action === 'submit' ? "Enviado para análise." : "Sincronizado com sucesso.",
                className: "bg-green-600 text-white border-none" 
            });
            fetchTemplates();
        } catch (e) {
            toast({ title: "Erro", description: "Falha na operação.", variant: "destructive" });
        } finally {
            setActionLoading(null);
        }
    };

    const renderStatus = (status: string) => {
        const statusMap: any = {
            APPROVED: { color: 'text-green-700 bg-green-100 border-green-200', icon: CheckCircle, label: 'Aprovado' },
            PENDING: { color: 'text-yellow-700 bg-yellow-100 border-yellow-200', icon: Clock, label: 'Análise' },
            REJECTED: { color: 'text-red-700 bg-red-100 border-red-200', icon: XCircle, label: 'Rejeitado' },
            PAUSED: { color: 'text-orange-700 bg-orange-100 border-orange-200', icon: AlertTriangle, label: 'Pausado' },
            DRAFT: { color: 'text-gray-600 bg-gray-100 border-gray-200', icon: FileText, label: 'Rascunho' },
        };
        const s = statusMap[status] || statusMap.DRAFT;
        const Icon = s.icon;
        return <span className={`badge ${s.color} flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold border`}>
            <Icon size={12} /> {s.label}
        </span>;
    };

    return (
        <div className="p-6 md:p-8 h-full overflow-y-auto bg-page">
            
            {/* Header da Página */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2 text-text-primary">
                        <Layout className="text-saas-primary" /> Modelos de Mensagem
                    </h1>
                    <p className="text-text-secondary text-sm">Crie e gerencie templates de alta conversão.</p>
                </div>
                <button onClick={() => { resetForm(); setIsModalOpen(true); }} className="btn-primary w-full md:w-auto">
                    <Plus size={18} /> Novo Modelo
                </button>
            </div>

            {/* ABAS (Tabs) */}
            <div className="flex gap-4 mb-6 border-b border-border">
                <button
                    onClick={() => setActiveTab('mine')}
                    className={`pb-3 px-2 text-sm font-bold flex items-center gap-2 transition-all border-b-2 ${activeTab === 'mine' ? 'border-saas-primary text-saas-primary' : 'border-transparent text-text-secondary hover:text-text-primary'}`}
                >
                    <MessageSquare size={16} /> Meus Modelos
                </button>
                <button
                    onClick={() => setActiveTab('examples')}
                    className={`pb-3 px-2 text-sm font-bold flex items-center gap-2 transition-all border-b-2 ${activeTab === 'examples' ? 'border-saas-primary text-saas-primary' : 'border-transparent text-text-secondary hover:text-text-primary'}`}
                >
                    <Lightbulb size={16} /> Modelos Prontos
                </button>
            </div>

            {/* CONTEÚDO DA ABA SELECIONADA */}
            {activeTab === 'mine' ? (
                <>
                    {templates.length === 0 ? (
                        <div className="text-center py-20 bg-surface rounded-xl border border-dashed border-border">
                            <FileText size={48} className="mx-auto text-text-secondary/50 mb-4" />
                            <h3 className="text-lg font-bold text-text-primary">Nenhum modelo encontrado</h3>
                            <p className="text-text-secondary text-sm mt-1 mb-4">Você ainda não criou nenhum template.</p>
                            <button onClick={() => setActiveTab('examples')} className="text-saas-primary font-bold hover:underline">
                                Ver Modelos Prontos
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {templates.map(t => {
                                const header = t.components.find(c => c.type === 'HEADER');
                                const body = t.components.find(c => c.type === 'BODY');
                                const footer = t.components.find(c => c.type === 'FOOTER');
                                const buttons = t.components.find(c => c.type === 'BUTTONS');

                                return (
                                    <div key={t.id} className="bg-surface border border-border rounded-xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col group">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="overflow-hidden">
                                                <h3 className="font-bold text-sm text-text-primary truncate" title={t.name}>{t.name}</h3>
                                                <p className="text-[10px] text-text-secondary uppercase font-bold tracking-wider mt-1">{t.category}</p>
                                            </div>
                                            {renderStatus(t.status)}
                                        </div>

                                        <div className="flex-1 bg-page p-3 rounded-lg border border-border mb-4 relative overflow-hidden">
                                            <div className="bg-white dark:bg-[#202c33] rounded-lg shadow-sm text-sm overflow-hidden border-l-4 border-saas-primary">
                                                {header && (
                                                    <div className="bg-gray-50/50 dark:bg-black/10 border-b border-black/5">
                                                        {header.format === 'TEXT' ? (
                                                            <p className="font-bold text-text-primary text-[11px] p-2">{header.text}</p>
                                                        ) : (
                                                            <div className="h-16 flex flex-col items-center justify-center text-text-secondary gap-1">
                                                                {header.format === 'IMAGE' && <ImageIcon size={18} />}
                                                                {header.format === 'VIDEO' && <Video size={18} />}
                                                                {header.format === 'DOCUMENT' && <FileCheck size={18} />}
                                                                <span className="text-[8px] font-bold uppercase">{header.format}</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                                <div className="p-3">
                                                    <p className="text-text-primary whitespace-pre-wrap text-[11px] leading-relaxed">
                                                        {body?.text || 'Sem conteúdo'}
                                                    </p>
                                                    {footer && <p className="mt-2 text-[9px] text-text-secondary italic">{footer.text}</p>}
                                                </div>
                                            </div>
                                            {buttons && buttons.buttons?.map((btn: any, idx: number) => (
                                                <div key={idx} className="mt-1.5 bg-white dark:bg-[#202c33] py-1.5 text-center rounded text-[10px] text-saas-primary font-bold shadow-sm border border-black/5 flex items-center justify-center gap-1">
                                                    {btn.text}
                                                </div>
                                            ))}
                                        </div>

                                        <div className="flex gap-2 pt-3 border-t border-border">
                                            {t.status === 'DRAFT' ? (
                                                <button onClick={() => handleAction(t.id, 'submit')} disabled={!!actionLoading} className="flex-1 btn-primary py-2 text-xs">
                                                    {actionLoading === t.id + 'submit' ? <Loader className="animate-spin" size={14}/> : <><Send size={14} /> Enviar</>}
                                                </button>
                                            ) : (
                                                <button onClick={() => handleAction(t.id, 'sync')} disabled={!!actionLoading} className="flex-1 btn-action py-2 text-xs">
                                                    {actionLoading === t.id + 'sync' ? <Loader className="animate-spin" size={14}/> : <><RefreshCw size={14} /> Sync</>}
                                                </button>
                                            )}
                                            <button onClick={() => handleAction(t.id, 'delete')} disabled={!!actionLoading} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                                {actionLoading === t.id + 'delete' ? <Loader className="animate-spin" size={16}/> : <Trash2 size={16} />}
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </>
            ) : (
                /* GRID DE MODELOS PRONTOS */
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {PRE_APPROVED_TEMPLATES.map((t, idx) => (
                        <div key={idx} className="bg-surface border border-border rounded-xl p-5 shadow-sm hover:border-saas-primary transition-all flex flex-col group">
                            <div className="flex justify-between items-start mb-4">
                                <div className="overflow-hidden">
                                    <h3 className="font-bold text-sm text-text-primary truncate">{t.name}</h3>
                                    <p className="text-[10px] text-text-secondary uppercase font-bold tracking-wider mt-1">{t.category}</p>
                                </div>
                            </div>

                            <div className="flex-1 bg-page p-3 rounded-lg border border-border mb-4 relative overflow-hidden opacity-90 group-hover:opacity-100">
                                <div className="bg-white dark:bg-[#202c33] rounded-lg shadow-sm text-sm overflow-hidden border-l-4 border-slate-400 group-hover:border-saas-primary transition-colors">
                                    {t.headerType && (
                                        <div className="bg-gray-50/50 dark:bg-black/10 border-b border-black/5">
                                            {t.headerType === 'TEXT' ? (
                                                <p className="font-bold text-text-primary text-[11px] p-2">{t.headerText}</p>
                                            ) : (
                                                <div className="h-16 flex flex-col items-center justify-center text-text-secondary gap-1">
                                                    {t.headerType === 'IMAGE' && <ImageIcon size={18} />}
                                                    <span className="text-[8px] font-bold uppercase">{t.headerType}</span>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                    <div className="p-3">
                                        <p className="text-text-primary whitespace-pre-wrap text-[11px] leading-relaxed">
                                            {t.bodyText}
                                        </p>
                                        {t.footerText && <p className="mt-2 text-[9px] text-text-secondary italic">{t.footerText}</p>}
                                    </div>
                                </div>
                                {t.buttons.map((btn, i) => (
                                    <div key={i} className="mt-1.5 bg-white dark:bg-[#202c33] py-1.5 text-center rounded text-[10px] text-saas-primary font-bold shadow-sm border border-black/5">
                                        {btn.text}
                                    </div>
                                ))}
                            </div>

                            <button onClick={() => handleUseExample(t)} className="w-full btn-primary py-2 text-xs flex justify-center gap-2">
                                Usar Modelo <ArrowRight size={14} />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* --- MODAL DE CRIAÇÃO --- */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in">
                    <div className="bg-surface w-full max-w-5xl rounded-2xl shadow-2xl border border-border flex flex-col max-h-[95vh] animate-in zoom-in-95">
                        
                        <div className="px-6 py-4 border-b border-border flex justify-between items-center bg-page/50">
                            <div>
                                <h2 className="text-xl font-bold text-text-primary flex items-center gap-2">
                                    <MessageSquare className="text-saas-primary" size={24} /> Criar / Editar Modelo
                                </h2>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="text-text-secondary hover:text-red-500 transition-colors">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 md:p-8">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                                <div className="space-y-6">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="input-label">Nome do Modelo</label>
                                            <input type="text" placeholder="ex: promocao_pix" className="input-field"
                                                value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                                        </div>
                                        <div>
                                            <label className="input-label">Categoria</label>
                                            <select className="input-field" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                                                <option value="MARKETING">Marketing</option>
                                                <option value="UTILITY">Utilidade</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="p-4 bg-page/50 rounded-xl border border-border">
                                        <label className="input-label mb-3">Tipo de Cabeçalho</label>
                                        <div className="grid grid-cols-4 gap-2">
                                            {['TEXT', 'IMAGE', 'VIDEO', 'DOCUMENT'].map(type => (
                                                <button key={type} onClick={() => setFormData({...formData, headerType: type})}
                                                    className={`py-2 rounded-lg border-2 text-[10px] font-bold transition-all ${formData.headerType === type ? 'border-saas-primary bg-saas-primary/10 text-saas-primary' : 'border-transparent bg-surface text-text-secondary'}`}>
                                                    {type}
                                                </button>
                                            ))}
                                        </div>
                                        {formData.headerType === 'TEXT' && (
                                            <input type="text" className="input-field mt-3" placeholder="Texto do cabeçalho..." 
                                                value={formData.headerText} onChange={e => setFormData({...formData, headerText: e.target.value})} />
                                        )}
                                    </div>

                                    <div>
                                        <label className="input-label">Corpo da Mensagem</label>
                                        <textarea rows={6} className="input-field leading-relaxed" placeholder="Olá {{1}}..."
                                            value={formData.bodyText} onChange={e => setFormData({...formData, bodyText: e.target.value})} />
                                    </div>

                                    <div>
                                        <label className="input-label">Rodapé (Opcional)</label>
                                        <input type="text" className="input-field" placeholder="Ex: Cancele enviando SAIR"
                                            value={formData.footerText} onChange={e => setFormData({...formData, footerText: e.target.value})} />
                                    </div>

                                    <div className="p-4 border border-border rounded-xl bg-page/30">
                                        <div className="flex justify-between items-center mb-3">
                                            <label className="input-label mb-0">Botões de Ação (Máx 3)</label>
                                            {formData.buttons.length < 3 && (
                                                <button onClick={handleAddButton} className="text-xs text-saas-primary font-bold flex items-center gap-1 hover:underline">
                                                    <PlusCircle size={14} /> Adicionar Botão
                                                </button>
                                            )}
                                        </div>

                                        <div className="space-y-3">
                                            {formData.buttons.map((button, index) => (
                                                <div key={index} className="flex flex-col gap-2 p-3 bg-surface border border-border rounded-lg relative">
                                                    <button onClick={() => handleRemoveButton(index)} className="absolute top-2 right-2 text-gray-400 hover:text-red-500">
                                                        <X size={14} />
                                                    </button>
                                                    <div className="flex gap-2">
                                                        <select className="w-1/3 input-field text-xs" 
                                                            value={button.type} 
                                                            onChange={e => handleButtonChange(index, 'type', e.target.value)}>
                                                            <option value="NONE">Nenhum</option>
                                                            <option value="QUICK_REPLY">Resposta</option>
                                                            <option value="URL">Link</option>
                                                            <option value="PHONE_NUMBER">Telefone</option>
                                                        </select>
                                                        <input type="text" placeholder="Texto do botão" className="flex-1 input-field" disabled={button.type === 'NONE'}
                                                            value={button.text} 
                                                            onChange={e => handleButtonChange(index, 'text', e.target.value)} />
                                                    </div>
                                                    {['URL', 'PHONE_NUMBER'].includes(button.type) && (
                                                        <input type="text" placeholder={button.type === 'URL' ? "https://..." : "+55..."} className="input-field"
                                                            value={button.value} 
                                                            onChange={e => handleButtonChange(index, 'value', e.target.value)} />
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                </div>

                                {/* PREVIEW DO CELULAR */}
                                <div className="hidden lg:flex flex-col items-center justify-center bg-page/50 rounded-2xl border-2 border-dashed border-border p-4">
                                    <div className="w-[280px] bg-[#e5ddd5] dark:bg-[#0b141a] rounded-2xl shadow-xl overflow-hidden border-[6px] border-gray-800">
                                        <div className="bg-[#075E54] p-3 text-white text-[10px] font-bold">Preview WhatsApp</div>
                                        <div className="p-3 space-y-2 min-h-[320px]" style={{backgroundImage: 'url("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png")', backgroundSize: 'contain'}}>
                                            <div className="bg-white dark:bg-[#202c33] rounded-lg shadow-sm overflow-hidden">
                                                {formData.headerType !== 'TEXT' && (
                                                    <div className="bg-gray-200 dark:bg-gray-700 h-24 flex items-center justify-center text-gray-400">
                                                        {formData.headerType === 'IMAGE' && <ImageIcon size={24} />}
                                                        {formData.headerType === 'VIDEO' && <Video size={24} />}
                                                        {formData.headerType === 'DOCUMENT' && <FileCheck size={24} />}
                                                    </div>
                                                )}
                                                <div className="p-2.5">
                                                    {formData.headerType === 'TEXT' && <p className="font-bold text-xs mb-1 text-black dark:text-white">{formData.headerText}</p>}
                                                    <p className="text-[11px] text-black dark:text-white leading-tight whitespace-pre-wrap">{formData.bodyText.replace('{{1}}', 'Cliente') || '...'}</p>
                                                    {formData.footerText && <p className="text-[9px] text-gray-400 mt-1.5">{formData.footerText}</p>}
                                                </div>
                                                {formData.buttons.filter(b => b.type !== 'NONE').map((btn, idx) => (
                                                    <div key={idx} className="border-t border-gray-100 dark:border-gray-800 py-2 text-center text-saas-primary font-bold text-[11px]">
                                                        {btn.text || 'Botão'}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-6 border-t border-border flex justify-end gap-3 bg-page/30 rounded-b-2xl">
                            <button onClick={() => setIsModalOpen(false)} className="btn-secondary">Cancelar</button>
                            <button onClick={handleCreate} disabled={isLoading} className="btn-primary min-w-[160px]">
                                {isLoading ? <Loader className="animate-spin" size={18} /> : 'Salvar e Enviar para Meta'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};