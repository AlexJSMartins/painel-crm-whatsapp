// src/pages/TemplatesPage.tsx
import React, { useState, useEffect } from 'react';
import {
    Plus, RefreshCw, Trash2, Send, CheckCircle, XCircle, Clock, AlertTriangle,
    FileText, Layout, Zap, Info, ChevronDown, X,
    Loader, MessageSquare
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

export const TemplatesPage: React.FC = () => {
    const [templates, setTemplates] = useState<Template[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    // --- FORMULÁRIO COMPLETO ---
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

    const fetchTemplates = async () => {
        const token = localStorage.getItem('crm_token');
        try {
            const res = await fetch(`${API_URL}/templates`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) setTemplates(await res.json());
        } catch (error) { console.error("Erro ao buscar templates", error); }
    };

    useEffect(() => { fetchTemplates(); }, []);

    // --- CONSTRUÇÃO DO JSON PARA A META (COM CORREÇÃO DE EXEMPLOS) ---
    const buildComponents = () => {
        const components = [];

        // 1. HEADER (Opcional)
        if (formData.headerText) {
            // Verifica se tem variável no Header (ex: {{1}})
            const headerVars = (formData.headerText.match(/{{[0-9]+}}/g) || []).length;
            const headerComponent: any = {
                type: 'HEADER',
                format: 'TEXT',
                text: formData.headerText
            };

            // Adiciona exemplos se tiver variáveis
            if (headerVars > 0) {
                headerComponent.example = {
                    header_text: [Array(headerVars).fill("Exemplo")]
                };
            }
            components.push(headerComponent);
        }

        // 2. BODY (Obrigatório)
        const bodyVars = (formData.bodyText.match(/{{[0-9]+}}/g) || []).length;
        const bodyComponent: any = {
            type: 'BODY',
            text: formData.bodyText
        };

        // AQUI ESTÁ A CORREÇÃO: Adiciona 'example' se tiver {{1}}, {{2}}...
        if (bodyVars > 0) {
            // Se tiver 1 variável, manda ["João"]. Se tiver 2, ["João", "Exemplo"]
            const examples = [];
            for (let i = 0; i < bodyVars; i++) {
                if (i === 0) examples.push("João"); // Primeiro costuma ser nome
                else examples.push("Exemplo");
            }

            bodyComponent.example = {
                body_text: [examples]
            };
        }
        components.push(bodyComponent);

        // 3. FOOTER (Opcional)
        if (formData.footerText) {
            components.push({
                type: 'FOOTER',
                text: formData.footerText
            });
        }

        // 4. BUTTONS (Opcional)
        if (
            formData.buttonType === 'QUICK_REPLY' &&
            formData.buttonText
        ) {
            if (formData.category === 'MARKETING') {
                alert('Templates de MARKETING não permitem Quick Reply.');
                return [];
            }

            components.push({
                type: 'BUTTONS',
                buttons: [
                    {
                        type: 'QUICK_REPLY',
                        text: formData.buttonText
                    }
                ]
            });
        }

        return components;
    };

    const handleCreate = async () => {
        if (!formData.name || !formData.bodyText) return alert("Nome e Mensagem são obrigatórios.");

        const cleanName = formData.name.toLowerCase().trim().replace(/\s+/g, '_');
        if (!/^[a-z0-9_]+$/.test(cleanName)) return alert("Nome inválido: use apenas letras minúsculas, números e _");

        const token = localStorage.getItem('crm_token');
        setIsLoading(true);

        if (formData.category === 'MARKETING') {
            const body = formData.bodyText.toLowerCase();
            const hasContext =
                body.includes('recebeu') ||
                body.includes('porque') ||
                body.includes('se cadastrou');

            if (!hasContext) {
                alert(
                    'Templates de MARKETING exigem contexto.\nEx: "Você recebeu esta mensagem porque..."'
                );
                return;
            }
        }


        try {
            const res = await fetch(`${API_URL}/templates`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({
                    name: cleanName,
                    category: formData.category,
                    language: formData.language,
                    components: buildComponents()
                })
            });

            if (!res.ok) throw new Error((await res.json()).message);

            setIsModalOpen(false);
            fetchTemplates();
            setFormData({ name: '', category: 'MARKETING', language: 'pt_BR', headerText: '', bodyText: '', footerText: '', buttonType: 'NONE', buttonText: '' });

        } catch (error: any) { alert("Erro: " + error.message); }
        finally { setIsLoading(false); }
    };

    const handleAction = async (id: string, action: 'submit' | 'sync' | 'delete') => {
        const token = localStorage.getItem('crm_token');
        try {
            let url = `${API_URL}/templates/${id}`;
            let method = 'DELETE';

            if (action === 'submit') {
                if (!confirm("Enviar para a Meta?")) return;
                url += '/submit'; method = 'POST';
            } else if (action === 'sync') {
                url += '/sync'; method = 'POST';
            } else {
                if (!confirm("Excluir modelo?")) return;
            }

            const res = await fetch(url, { method, headers: { 'Authorization': `Bearer ${token}` } });
            if (res.ok) {
                if (action === 'submit') alert("Enviado para análise!");
                if (action === 'sync') alert("Sincronizado!");
                fetchTemplates();
            } else {
                throw new Error();
            }
        } catch (e) { alert("Erro ao processar ação."); }
    };

    // Renderiza Badge de Status
    const renderStatus = (status: string) => {
        const statusMap: any = {
            APPROVED: { color: 'text-green-700 bg-green-100 border-green-200', icon: CheckCircle, label: 'Aprovado' },
            PENDING: { color: 'text-yellow-700 bg-yellow-100 border-yellow-200', icon: Clock, label: 'Em Análise' },
            REJECTED: { color: 'text-red-700 bg-red-100 border-red-200', icon: XCircle, label: 'Rejeitado' },
            PAUSED: { color: 'text-orange-700 bg-orange-100 border-orange-200', icon: AlertTriangle, label: 'Pausado' },
            DRAFT: { color: 'text-gray-600 bg-gray-100 border-gray-200', icon: FileText, label: 'Rascunho' },
        };
        const s = statusMap[status] || statusMap.DRAFT;
        const Icon = s.icon;
        return <span className={`badge ${s.color}`}><Icon size={12} /> {s.label}</span>;
    };

    return (
        <div className="p-6 md:p-8 h-full overflow-y-auto">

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

                        {/* Preview Estilo WhatsApp */}
                        <div className="flex-1 bg-[var(--bg-page)] p-3 rounded-lg border border-[var(--input-border)] mb-4 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-2 opacity-5 pointer-events-none"><Zap size={60} /></div>
                            <div className="bg-white dark:bg-[#202c33] p-2 rounded-lg shadow-sm text-sm border-l-4 border-[var(--saas-primary)]">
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
                                <div className="mt-2 bg-white dark:bg-[#202c33] py-1.5 text-center rounded text-xs text-[var(--saas-primary)] font-bold shadow-sm cursor-default">
                                    {t.components.find(c => c.type === 'BUTTONS').buttons[0].text}
                                </div>
                            )}
                        </div>

                        <div className="flex gap-2 pt-3 border-t border-[var(--input-border)]">
                            {t.status === 'DRAFT' ? (
                                <button onClick={() => handleAction(t.id, 'submit')} className="flex-1 btn-primary py-2 text-xs">
                                    <Send size={14} /> Enviar
                                </button>
                            ) : (
                                <button onClick={() => handleAction(t.id, 'sync')} className="flex-1 btn-action">
                                    <RefreshCw size={14} /> Sync
                                </button>
                            )}
                            <button onClick={() => handleAction(t.id, 'delete')} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors border border-transparent hover:border-red-200">
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* --- MODAL DE CRIAÇÃO (LAYOUT MELHORADO) --- */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in backdrop-blur-sm">
                    <div className="bg-surface w-full max-w-4xl rounded-2xl shadow-2xl border border-[var(--input-border)] flex flex-col max-h-[90vh]">

                        {/* Modal Header */}
                        <div className="px-6 py-4 border-b border-[var(--input-border)] flex justify-between items-center bg-[var(--bg-page)]/50">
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

                                {/* COLUNA ESQUERDA: Configurações Técnicas */}
                                <div className="lg:col-span-5 space-y-6 border-r border-[var(--input-border)] pr-0 lg:pr-8">
                                    <h3 className="text-sm font-bold text-text-primary uppercase tracking-wider mb-4 border-b border-[var(--input-border)] pb-2">Configuração</h3>

                                    <div>
                                        <label className="input-label">Nome do Modelo (Sistema)</label>
                                        <input type="text" placeholder="ex: promocao_black_friday" className="input-field"
                                            value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                                        <p className="text-[12px] text-text-primary mt-1.5 flex items-center gap-1 bg-slate-200">
                                            <Info size={10} /> Apenas letras minúsculas, números e underline (_).
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="input-label">Categoria</label>
                                            <div className="relative">
                                                <select className="input-field appearance-none cursor-pointer"
                                                    value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })}>
                                                    <option value="MARKETING">Marketing</option>
                                                    <option value="UTILITY">Utilidade</option>
                                                    <option value="AUTHENTICATION">Autenticação</option>
                                                </select>
                                                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none" size={16} />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="input-label">Idioma</label>
                                            <div className="relative">
                                                <select className="input-field appearance-none cursor-not-allowed bg-[var(--bg-page)] opacity-70" disabled value="pt_BR">
                                                    <option value="pt_BR">Português (BR)</option>
                                                </select>
                                                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none" size={16} />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-[var(--saas-primary)]/10 p-4 rounded-xl border border-[var(--saas-primary)]/20">
                                        <p className="text-sm text-[var(--saas-primary)] font-bold flex items-center gap-2 mb-2">
                                            <Zap size={16} /> Dica de Variáveis
                                        </p>
                                        <p className="text-xs text-text-primary leading-relaxed opacity-80">
                                            Para personalizar a mensagem com o nome do cliente, use o código
                                            <code className="bg-white dark:bg-black/30 px-1.5 py-0.5 rounded mx-1 font-mono font-bold text-[var(--saas-primary)]">{`{{1}}`}</code>.
                                            <br /><br />
                                            Exemplo: <em>"Olá <strong>{`{{1}}`}</strong>, temos uma oferta!"</em>
                                        </p>
                                    </div>
                                </div>

                                {/* COLUNA DIREITA: Conteúdo Visual */}
                                <div className="lg:col-span-7 space-y-5">
                                    <h3 className="text-sm font-bold text-text-primary uppercase tracking-wider mb-4 border-b border-[var(--input-border)] pb-2">Conteúdo da Mensagem</h3>

                                    <div>
                                        <label className="input-label">Cabeçalho (Opcional)</label>
                                        <input type="text" placeholder="Ex: Novidade Chegando!" className="input-field font-bold"
                                            value={formData.headerText} onChange={e => setFormData({ ...formData, headerText: e.target.value })} />
                                    </div>

                                    <div>
                                        <label className="input-label">Corpo da Mensagem <span className="text-red-500">*</span></label>
                                        <div className="relative">
                                            <textarea rows={6} className="input-field resize-none leading-relaxed"
                                                placeholder="Digite aqui sua mensagem. Use {{1}} para variáveis."
                                                value={formData.bodyText} onChange={e => setFormData({ ...formData, bodyText: e.target.value })} />
                                            <div className="absolute bottom-3 right-3 text-[10px] text-text-secondary bg-[var(--bg-surface)] px-1">
                                                {formData.bodyText.length} caracteres
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="input-label">Rodapé (Opcional)</label>
                                        <input type="text" placeholder="Ex: Equipe de Suporte" className="input-field text-xs text-text-secondary"
                                            value={formData.footerText} onChange={e => setFormData({ ...formData, footerText: e.target.value })} />
                                    </div>

                                    <div className="p-4 border border-[var(--input-border)] rounded-xl bg-[var(--bg-page)]/50">
                                        <label className="input-label mb-3">Botões Interativos (Opcional)</label>
                                        <div className="flex gap-4">
                                            <div className="w-1/3">
                                                <select className="input-field text-xs"
                                                    value={formData.buttonType} onChange={e => setFormData({ ...formData, buttonType: e.target.value })}>
                                                    <option value="NONE">Sem Botões</option>
                                                    <option value="QUICK_REPLY">Quick Reply</option>
                                                </select>
                                            </div>
                                            <div className="flex-1">
                                                <input type="text" placeholder="Texto do Botão (ex: Sim, quero)"
                                                    className="input-field text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                                    disabled={formData.buttonType === 'NONE'}
                                                    value={formData.buttonText} onChange={e => setFormData({ ...formData, buttonText: e.target.value })} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Footer do Modal */}
                        <div className="p-6 border-t border-[var(--input-border)] flex justify-end gap-3 bg-[var(--bg-page)]/30 rounded-b-2xl">
                            <button onClick={() => setIsModalOpen(false)} className="btn-secondary">
                                Cancelar
                            </button>
                            <button onClick={handleCreate} disabled={isLoading} className="btn-primary min-w-[140px]">
                                {isLoading ? <Loader className="animate-spin" size={18} /> : <><Plus size={18} /> Criar Modelo</>}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};