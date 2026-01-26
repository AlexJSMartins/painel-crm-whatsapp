// src/pages/TemplatesPage.tsx
import React, { useState, useEffect } from 'react';
import {
    Plus, RefreshCw, Trash2, Send, CheckCircle, XCircle, Clock, AlertTriangle,
    FileText, Layout, Zap, Info, X,
    Loader, MessageSquare, AlertCircle
} from 'lucide-react';

const API_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3000';

// --- TIPOS ---
interface Template {
    id: string;
    name: string;
    category: string;
    language: string;
    status: 'DRAFT' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'PAUSED';
    components: any[];
}

interface Notification {
    show: boolean;
    message: string;
    type: 'success' | 'error' | 'info';
}

export const TemplatesPage: React.FC = () => {
    const [templates, setTemplates] = useState<Template[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false); // Loading para criação (Modal)
    const [actionLoading, setActionLoading] = useState<string | null>(null); // Loading para ações na lista
    
    // Feedback de Notificação (Toast)
    const [notification, setNotification] = useState<Notification>({ show: false, message: '', type: 'info' });

    // --- FORMULÁRIO ---
    const [formData, setFormData] = useState({
        name: '',
        category: 'MARKETING',
        language: 'pt_BR',
        headerText: '',
        bodyText: '',
        footerText: '',
        buttonType: 'NONE',
        buttonText: ''
    });

    const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
        setNotification({ show: true, message, type });
        setTimeout(() => setNotification({ show: false, message: '', type: 'info' }), 4000);
    };

    const fetchTemplates = async () => {
        const token = localStorage.getItem('crm_token');
        try {
            const res = await fetch(`${API_URL}/templates`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) setTemplates(await res.json());
        } catch (error) {
            console.error("Erro ao buscar templates", error);
        }
    };

    useEffect(() => { fetchTemplates(); }, []);

    const buildComponents = () => {
        const components = [];
        if (formData.headerText) {
            const headerVars = (formData.headerText.match(/{{[0-9]+}}/g) || []).length;
            const headerComponent: any = { type: 'HEADER', format: 'TEXT', text: formData.headerText };
            if (headerVars > 0) {
                headerComponent.example = { header_text: [Array(headerVars).fill("Exemplo")] };
            }
            components.push(headerComponent);
        }

        const bodyVars = (formData.bodyText.match(/{{[0-9]+}}/g) || []).length;
        const bodyComponent: any = { type: 'BODY', text: formData.bodyText };
        if (bodyVars > 0) {
            const examples = [];
            for (let i = 0; i < bodyVars; i++) {
                examples.push(i === 0 ? "João" : "Exemplo");
            }
            bodyComponent.example = { body_text: [examples] };
        }
        components.push(bodyComponent);

        if (formData.footerText) {
            components.push({ type: 'FOOTER', text: formData.footerText });
        }

        if (formData.buttonType === 'QUICK_REPLY' && formData.buttonText) {
            if (formData.category === 'MARKETING') {
                showToast('Marketing não permite Quick Reply.', 'error');
                return null;
            }
            components.push({
                type: 'BUTTONS',
                buttons: [{ type: 'QUICK_REPLY', text: formData.buttonText }]
            });
        }
        return components;
    };

    const handleCreate = async () => {
        if (!formData.name || !formData.bodyText) return showToast("Nome e Mensagem obrigatórios.", "error");

        const cleanName = formData.name.toLowerCase().trim().replace(/\s+/g, '_');
        const components = buildComponents();
        if (!components) return;

        // Validação de Marketing (Contexto Obrigatório)
        if (formData.category === 'MARKETING') {
            const body = formData.bodyText.toLowerCase();
            const hasContext = body.includes('recebeu') || body.includes('porque') || body.includes('se cadastrou');
            if (!hasContext) {
                return showToast('Marketing exige contexto (Ex: "Você recebeu...")', 'error');
            }
        }

        setIsLoading(true);
        const token = localStorage.getItem('crm_token');

        try {
            const res = await fetch(`${API_URL}/templates`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({
                    name: cleanName,
                    category: formData.category,
                    language: formData.language,
                    components: components
                })
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.message || "Erro ao criar");
            }

            showToast("Template criado com sucesso!");
            setIsModalOpen(false);
            fetchTemplates();
            setFormData({ name: '', category: 'MARKETING', language: 'pt_BR', headerText: '', bodyText: '', footerText: '', buttonType: 'NONE', buttonText: '' });
        } catch (error: any) {
            showToast(error.message, "error");
        } finally {
            setIsLoading(false);
        }
    };

    const handleAction = async (id: string, action: 'submit' | 'sync' | 'delete') => {
        const token = localStorage.getItem('crm_token');
        
        if (action === 'submit' && !confirm("Enviar para a Meta?")) return;
        if (action === 'delete' && !confirm("Excluir modelo?")) return;

        setActionLoading(id + action);

        try {
            let url = `${API_URL}/templates/${id}`;
            let method = 'DELETE';

            if (action === 'submit') { url += '/submit'; method = 'POST'; }
            else if (action === 'sync') { url += '/sync'; method = 'POST'; }

            const res = await fetch(url, { method, headers: { 'Authorization': `Bearer ${token}` } });
            
            if (res.ok) {
                const msgs = { submit: "Enviado para análise!", sync: "Sincronizado!", delete: "Excluído!" };
                showToast(msgs[action]);
                fetchTemplates();
            } else {
                throw new Error();
            }
        } catch (e) {
            showToast("Erro na ação.", "error");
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
        return <span className={`badge ${s.color}`}><Icon size={12} /> {s.label}</span>;
    };

    return (
        <div className="p-6 md:p-8 h-full overflow-y-auto bg-page">
            
            {/* NOTIFICAÇÃO TOAST CUSTOMIZADA COM SEU TEMA */}
            {notification.show && (
                <div className={`fixed top-5 right-5 z-[100] flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl animate-in slide-in-from-top-2 border ${
                    notification.type === 'success' ? 'bg-green-500 text-white' : 
                    notification.type === 'error' ? 'bg-red-500 text-white' : 'bg-saas-primary text-white'
                }`} style={{ backgroundColor: notification.type === 'info' ? 'var(--saas-primary)' : '' }}>
                    {notification.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                    <span className="font-bold text-sm">{notification.message}</span>
                </div>
            )}

            {/* Header da Página */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2 text-text-primary">
                        <Layout className="text-[var(--saas-primary)]" /> Modelos de Mensagem
                    </h1>
                    <p className="text-text-secondary text-sm mt-1">
                        Gerencie seus templates aprovados para iniciar conversas ativas.
                    </p>
                </div>
                <button onClick={() => setIsModalOpen(true)} className="btn-primary w-full md:w-auto">
                    <Plus size={18} /> Novo Modelo
                </button>
            </div>

            {/* Grid de Templates */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {templates.map(t => (
                    <div key={t.id} className="bg-surface border border-[var(--input-border)] rounded-xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col group">
                        <div className="flex justify-between items-start mb-4">
                            <div className="overflow-hidden">
                                <h3 className="font-bold text-sm text-text-primary truncate" title={t.name}>{t.name}</h3>
                                <p className="text-[10px] text-text-secondary uppercase font-bold tracking-wider mt-1">{t.category}</p>
                            </div>
                            {renderStatus(t.status)}
                        </div>

                        {/* Preview Estilo WhatsApp (Usando suas variáveis de balão) */}
                        <div className="flex-1 bg-page p-3 rounded-lg border border-[var(--input-border)] mb-4 relative overflow-hidden">
                            <div className="bg-white dark:bg-[#202c33] p-3 rounded-lg shadow-sm text-sm border-l-4 border-[var(--saas-primary)]">
                                {t.components.find(c => c.type === 'HEADER') && (
                                    <p className="font-bold mb-1 text-text-primary">{t.components.find(c => c.type === 'HEADER').text}</p>
                                )}
                                <p className="text-text-primary whitespace-pre-wrap text-xs leading-relaxed">
                                    {t.components.find(c => c.type === 'BODY')?.text || 'Sem conteúdo'}
                                </p>
                                {t.components.find(c => c.type === 'FOOTER') && (
                                    <p className="mt-2 text-[10px] text-text-secondary">{t.components.find(c => c.type === 'FOOTER').text}</p>
                                )}
                            </div>
                            {t.components.find(c => c.type === 'BUTTONS') && (
                                <div className="mt-2 bg-white dark:bg-[#202c33] py-2 text-center rounded text-xs text-[var(--saas-primary)] font-bold shadow-sm">
                                    {t.components.find(c => c.type === 'BUTTONS').buttons[0].text}
                                </div>
                            )}
                        </div>

                        <div className="flex gap-2 pt-3 border-t border-[var(--input-border)]">
                            {t.status === 'DRAFT' ? (
                                <button 
                                    onClick={() => handleAction(t.id, 'submit')} 
                                    disabled={actionLoading === t.id + 'submit'}
                                    className="flex-1 btn-primary py-2 text-xs"
                                >
                                    {actionLoading === t.id + 'submit' ? <Loader className="animate-spin" size={14}/> : <><Send size={14} /> Enviar</>}
                                </button>
                            ) : (
                                <button 
                                    onClick={() => handleAction(t.id, 'sync')}
                                    disabled={actionLoading === t.id + 'sync'}
                                    className="flex-1 btn-action"
                                >
                                    {actionLoading === t.id + 'sync' ? <Loader className="animate-spin" size={14}/> : <><RefreshCw size={14} /> Sync</>}
                                </button>
                            )}
                            <button 
                                onClick={() => handleAction(t.id, 'delete')} 
                                disabled={actionLoading === t.id + 'delete'}
                                className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                            >
                                {actionLoading === t.id + 'delete' ? <Loader className="animate-spin" size={16}/> : <Trash2 size={16} />}
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* --- MODAL DE CRIAÇÃO --- */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in backdrop-blur-sm">
                    <div className="bg-surface w-full max-w-4xl rounded-2xl shadow-2xl border border-[var(--input-border)] flex flex-col max-h-[90vh]">

                        {/* Modal Header */}
                        <div className="px-6 py-4 border-b border-[var(--input-border)] flex justify-between items-center bg-page/50">
                            <div>
                                <h2 className="text-xl font-bold text-text-primary flex items-center gap-2">
                                    <MessageSquare className="text-[var(--saas-primary)]" size={24} /> Criar Novo Modelo
                                </h2>
                                <p className="text-xs text-text-secondary mt-0.5">Preencha os dados para submeter à Meta.</p>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="text-text-secondary hover:text-red-500 transition-colors p-1">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 md:p-8">
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                                {/* COLUNA ESQUERDA */}
                                <div className="lg:col-span-5 space-y-6 lg:border-r border-[var(--input-border)] lg:pr-8">
                                    <h3 className="input-label border-b border-[var(--input-border)] pb-2">Configuração</h3>

                                    <div>
                                        <label className="input-label">Nome do Modelo (Sistema)</label>
                                        <input type="text" placeholder="ex: promocao_black_friday" className="input-field"
                                            value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                                        <p className="text-[10px] text-text-secondary mt-1.5 flex items-center gap-1 italic">
                                            <Info size={10} /> Apenas letras, números e underline (_).
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="input-label">Categoria</label>
                                            <select className="input-field"
                                                value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })}>
                                                <option value="MARKETING">Marketing</option>
                                                <option value="UTILITY">Utilidade</option>
                                                <option value="AUTHENTICATION">Autenticação</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="input-label">Idioma</label>
                                            <select className="input-field opacity-60 cursor-not-allowed" disabled value="pt_BR">
                                                <option value="pt_BR">Português (BR)</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="p-4 rounded-xl border border-[var(--saas-primary)]/20 bg-[var(--saas-primary)]/5">
                                        <p className="text-sm font-bold flex items-center gap-2 mb-2 text-[var(--saas-primary)]">
                                            <Zap size={16} /> Variáveis
                                        </p>
                                        <p className="text-xs text-text-secondary leading-relaxed">
                                            Use <code className="font-bold text-[var(--saas-primary)] bg-surface px-1 rounded">{`{{1}}`}</code> para inserir dados dinâmicos como o nome do cliente.
                                        </p>
                                    </div>
                                </div>

                                {/* COLUNA DIREITA */}
                                <div className="lg:col-span-7 space-y-5">
                                    <h3 className="input-label border-b border-[var(--input-border)] pb-2">Conteúdo Visual</h3>

                                    <div>
                                        <label className="input-label">Cabeçalho (Opcional)</label>
                                        <input type="text" placeholder="Ex: Novidade Chegando!" className="input-field font-bold"
                                            value={formData.headerText} onChange={e => setFormData({ ...formData, headerText: e.target.value })} />
                                    </div>

                                    <div>
                                        <label className="input-label">Corpo da Mensagem *</label>
                                        <div className="relative">
                                            <textarea rows={6} className="input-field resize-none leading-relaxed"
                                                placeholder="Digite aqui sua mensagem. Use {{1}} para variáveis."
                                                value={formData.bodyText} onChange={e => setFormData({ ...formData, bodyText: e.target.value })} />
                                            <div className="absolute bottom-3 right-3 text-[10px] text-text-secondary">
                                                {formData.bodyText.length} caracteres
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="input-label">Rodapé (Opcional)</label>
                                        <input type="text" placeholder="Ex: Equipe de Suporte" className="input-field text-xs text-text-secondary"
                                            value={formData.footerText} onChange={e => setFormData({ ...formData, footerText: e.target.value })} />
                                    </div>

                                    <div className="p-4 border border-[var(--input-border)] rounded-xl bg-page/30">
                                        <label className="input-label mb-3">Botões Interativos</label>
                                        <div className="flex gap-4">
                                            <select className="w-1/3 input-field text-xs"
                                                value={formData.buttonType} onChange={e => setFormData({ ...formData, buttonType: e.target.value })}>
                                                <option value="NONE">Nenhum</option>
                                                <option value="QUICK_REPLY">Resposta Rápida</option>
                                            </select>
                                            <input type="text" placeholder="Texto do Botão"
                                                className="flex-1 input-field disabled:opacity-40"
                                                disabled={formData.buttonType === 'NONE'}
                                                value={formData.buttonText} onChange={e => setFormData({ ...formData, buttonText: e.target.value })} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Footer do Modal */}
                        <div className="p-6 border-t border-[var(--input-border)] flex justify-end gap-3 bg-page/30 rounded-b-2xl">
                            <button onClick={() => setIsModalOpen(false)} className="btn-secondary">
                                Cancelar
                            </button>
                            <button onClick={handleCreate} disabled={isLoading} className="btn-primary min-w-[150px]">
                                {isLoading ? <Loader className="animate-spin" size={18} /> : <><Plus size={18} /> Criar Modelo</>}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};