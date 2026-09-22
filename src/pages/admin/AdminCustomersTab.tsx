// src/pages/admin/AdminCustomersTab.tsx
import React, { useState, useEffect } from 'react';
import { Plus, Save, Loader2, Users, Calendar, Lock, Unlock, PlusCircle, MoreVertical, Bot, Copy, RefreshCw, Printer } from 'lucide-react';
import api from '../../services/api';
import { toast } from '../../ui/use-toast';

export const AdminCustomersTab = ({ adminSecret }: { adminSecret: string }) => {
    const [customers, setCustomers] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
    const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);

    // Modal Novo Cliente
    const [isUserModalOpen, setIsUserModalOpen] = useState(false);
    const [isCreatingUser, setIsCreatingUser] = useState(false);
    const [newUserData, setNewUserData] = useState({ name: '', email: '', tenantName: '', password: '' });

    // Modal God Mode (Bot)
    const [isBotModalOpen, setIsBotModalOpen] = useState(false);
    const [isSavingBot, setIsSavingBot] = useState(false);

    // ⬇️ NOVOS ESTADOS PARA MÚLTIPLOS BOTS
    const [customerBots, setCustomerBots] = useState<any[]>([]);
    const [selectedBotTenantId, setSelectedBotTenantId] = useState<string | null>(null);

    const [currentApiKey, setCurrentApiKey] = useState('');
    const [botFormData, setBotFormData] = useState({
        geminiPromptTemplate: '',
        webhookUrl: '',
        geminiApiKey: '',
        n8nWebhookToken: '' // <-- Novo campo do Token do n8n
    });

    // ⬇️ ESTADOS DO GERADOR DE IMPRESSORA
    const [printerToken, setPrinterToken] = useState('');
    const [isGeneratingPrinter, setIsGeneratingPrinter] = useState(false);

    const getHeaders = () => ({ 'painel-adm': adminSecret });

    const fetchCustomers = async () => {
        setIsLoading(true);
        try {
            const res = await api.get('/admin/customers', { headers: getHeaders() });
            setCustomers(res.data);
        } catch (error) {
            toast({ title: 'Erro ao carregar clientes', variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchCustomers();
    }, []);

    // Função para gerar um token aleatório seguro para o n8n
    const generateN8nToken = () => {
        const randomString = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
        const newToken = `sf-token-${randomString}`;
        setBotFormData({ ...botFormData, n8nWebhookToken: newToken });
        toast({ title: 'Novo token gerado! Lembre-se de salvar.', className: 'bg-green-600 text-white' });
    };

    const handleCreateCustomer = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newUserData.password.length < 6) return toast({ title: 'Senha muito curta', variant: 'destructive' });

        setIsCreatingUser(true);
        try {
            await api.post('/auth/signup', newUserData, { headers: getHeaders() });
            toast({ title: 'Cliente criado com sucesso!', className: 'bg-green-600 text-white' });
            setIsUserModalOpen(false);
            setNewUserData({ name: '', email: '', tenantName: '', password: '' });
            fetchCustomers();
        } catch (error: any) {
            toast({ title: 'Erro ao criar', description: error.response?.data?.message, variant: 'destructive' });
        } finally {
            setIsCreatingUser(false);
        }
    };

    const changeCustomerStatus = async (tenantId: string, newStatus: string) => {
        setActionLoadingId(tenantId);
        try {
            await api.patch(`/admin/customers/${tenantId}/status`, { status: newStatus }, { headers: getHeaders() });
            toast({ title: `Status alterado para ${newStatus}` });
            fetchCustomers();
        } catch (error) {
            toast({ title: 'Erro ao alterar status', variant: 'destructive' });
        } finally {
            setActionLoadingId(null);
            setOpenDropdownId(null);
        }
    };

    const addDaysToCustomer = async (tenantId: string) => {
        const days = prompt('Quantos dias deseja adicionar para este cliente? (Ex: 7, 30)');
        if (!days || isNaN(Number(days))) return;

        setActionLoadingId(tenantId);
        try {
            await api.patch(`/admin/customers/${tenantId}/add-days`, { days: Number(days) }, { headers: getHeaders() });
            toast({ title: `${days} dias adicionados!`, className: 'bg-green-600 text-white' });
            fetchCustomers();
        } catch (error) {
            toast({ title: 'Erro ao adicionar dias', variant: 'destructive' });
        } finally {
            setActionLoadingId(null);
            setOpenDropdownId(null);
        }
    };

    // =========================================================
    // LÓGICA DO GERADOR DA IMPRESSORA
    // =========================================================
    const handleGeneratePrinterToken = async () => {
        if (!selectedBotTenantId) return;
        setIsGeneratingPrinter(true);
        try {
            const res = await api.get(`/admin/customers/${selectedBotTenantId}/printer-token`, { headers: getHeaders() });
            setPrinterToken(res.data.deviceToken);
            toast({ title: 'Token da impressora gerado!', className: 'bg-green-600 text-white' });
        } catch (error) {
            toast({ title: 'Erro ao gerar token', variant: 'destructive' });
        } finally {
            setIsGeneratingPrinter(false);
        }
    };

    // =========================================================
    // LÓGICA DE SELEÇÃO DE MÚLTIPLOS BOTS NO GOD MODE
    // =========================================================
    const openBotConfig = (customer: any) => {
        // Normaliza para sempre ser um array
        const botsArray = customer.tenants || (Array.isArray(customer.tenant) ? customer.tenant : (customer.tenant ? [customer.tenant] : []));

        if (botsArray.length === 0) {
            toast({ title: 'Aviso', description: 'Este cliente ainda não criou nenhum bot.', variant: 'destructive' });
            return;
        }

        setCustomerBots(botsArray);
        selectBotForForm(botsArray[0]); // Por padrão, seleciona o Bot 1

        setIsBotModalOpen(true);
        setOpenDropdownId(null);
    };

    // Função auxiliar para preencher os campos quando troca de bot no Dropdown
    const selectBotForForm = (bot: any) => {
        setSelectedBotTenantId(bot.id);
        setPrinterToken(''); // <-- Limpa o token da impressora antigo ao trocar de cliente!
        setCurrentApiKey(bot.apiKey || 'Chave não gerada');
        setBotFormData({
            geminiPromptTemplate: bot.geminiPromptTemplate || '',
            webhookUrl: bot.webhookUrl || '',
            geminiApiKey: bot.geminiApiKey || '',
            n8nWebhookToken: bot.n8nWebhookToken || '' // <-- Novo campo do Token do n8n
        });
    };

    const handleSaveBotConfig = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedBotTenantId) return;

        setIsSavingBot(true);
        try {
            await api.patch(`/admin/customers/${selectedBotTenantId}/bot-config`, botFormData, { headers: getHeaders() });
            toast({ title: 'Configurações de IA salvas!', className: 'bg-green-600 text-white' });

            // Recarrega os dados por trás dos panos
            fetchCustomers();

            // Atualiza o estado local do array de bots para o usuário não precisar fechar e abrir
            setCustomerBots(prevBots => prevBots.map(b => b.id === selectedBotTenantId ? { ...b, ...botFormData } : b));

        } catch (error) {
            toast({ title: 'Erro ao salvar configurações do Bot', variant: 'destructive' });
        } finally {
            setIsSavingBot(false);
        }
    };

    const regenerateApiKey = async () => {
        if (!selectedBotTenantId) return;
        if (!window.confirm('Tem certeza? A chave atual deixará de funcionar e o n8n do cliente vai parar até você atualizar a chave.')) return;

        try {
            const res = await api.patch(`/admin/customers/${selectedBotTenantId}/regenerate-api-key`, {}, { headers: getHeaders() });
            setCurrentApiKey(res.data.apiKey); // Atualiza a chave na tela na mesma hora
            toast({ title: 'Nova chave gerada com sucesso!', className: 'bg-green-600 text-white' });
            fetchCustomers(); // Atualiza a tabela por trás
        } catch (error) {
            toast({ title: 'Erro ao gerar chave', variant: 'destructive' });
        }
    };

    const copyApiKey = () => {
        navigator.clipboard.writeText(currentApiKey);
        toast({ title: 'Chave copiada!', className: 'bg-slate-800 text-white' });
    };

    // Helpers
    const getStatusBadge = (status?: string) => {
        switch (status) {
            case 'ACTIVE': return <span className="bg-green-100 text-green-700 px-2.5 py-1 rounded-full text-xs font-bold">ATIVO</span>;
            case 'BANNED': return <span className="bg-red-100 text-red-700 px-2.5 py-1 rounded-full text-xs font-bold">BANIDO</span>;
            case 'OVERDUE': return <span className="bg-yellow-100 text-yellow-700 px-2.5 py-1 rounded-full text-xs font-bold">INADIMPLENTE</span>;
            case 'CANCELED': return <span className="bg-slate-200 text-slate-700 px-2.5 py-1 rounded-full text-xs font-bold">CANCELADO</span>;
            default: return <span className="bg-slate-100 text-slate-500 px-2.5 py-1 rounded-full text-xs font-bold">INATIVO</span>;
        }
    };

    const formatDate = (isoString?: string | null) => {
        if (!isoString) return '-';
        return new Date(isoString).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    };

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-visible animate-in fade-in pb-20" onClick={() => setOpenDropdownId(null)}>
            <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Users size={20} className="text-violet-600" /> Base de Clientes
                </h2>
                <span className="bg-violet-100 text-violet-800 text-xs font-bold px-3 py-1 rounded-full">
                    Total: {customers.length}
                </span>
                <button onClick={() => setIsUserModalOpen(true)} className="bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors shadow-sm">
                    <Plus size={16} /> Novo Cliente
                </button>
            </div>

            <div className="overflow-visible relative">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider">
                            <th className="p-4 font-bold">Cliente</th>
                            <th className="p-4 font-bold">Status</th>
                            <th className="p-4 font-bold">Vencimento</th>
                            <th className="p-4 font-bold text-right">Ações</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                        {isLoading ? (
                            <tr><td colSpan={4} className="p-8 text-center"><Loader2 className="w-6 h-6 text-violet-600 animate-spin mx-auto" /></td></tr>
                        ) : customers.length === 0 ? (
                            <tr><td colSpan={4} className="p-8 text-center text-slate-500">Nenhum cliente encontrado.</td></tr>
                        ) : (
                            customers.map((customer) => {
                                // Pega os bots do usuário
                                const botsArray = customer.tenants || (Array.isArray(customer.tenant) ? customer.tenant : (customer.tenant ? [customer.tenant] : []));
                                const firstBot = botsArray[0];

                                return (
                                    <tr key={customer.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="p-4">
                                            <p className="font-bold text-slate-900">{customer.name}</p>
                                            <p className="text-xs text-slate-500">{customer.email}</p>
                                            {botsArray.length > 1 && (
                                                <span className="inline-block mt-1 bg-violet-100 text-violet-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                                    {botsArray.length} Bots Criados
                                                </span>
                                            )}
                                        </td>
                                        <td className="p-4">{getStatusBadge(firstBot?.status)}</td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-1.5 text-slate-600">
                                                <Calendar size={14} />
                                                <span className={new Date(firstBot?.expiresAt || '') < new Date() ? 'text-red-500 font-bold' : ''}>
                                                    {formatDate(firstBot?.expiresAt)}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="p-4 text-right relative">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setOpenDropdownId(openDropdownId === customer.id ? null : customer.id);
                                                }}
                                                disabled={actionLoadingId === firstBot?.id}
                                                className="p-2 text-slate-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
                                            >
                                                {actionLoadingId === firstBot?.id ? <Loader2 size={18} className="animate-spin" /> : <MoreVertical size={18} />}
                                            </button>

                                            {openDropdownId === customer.id && firstBot && (
                                                <div className="absolute right-8 top-10 w-56 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden text-left animate-in fade-in zoom-in-95">
                                                    <button onClick={(e) => { e.stopPropagation(); openBotConfig(customer); }} className="w-full flex items-center gap-2 px-4 py-3 text-sm text-slate-700 hover:bg-slate-50 hover:text-violet-600 transition-colors font-semibold">
                                                        <Bot size={16} /> Configurar IA / n8n
                                                    </button>
                                                    <div className="h-px bg-slate-100"></div>
                                                    <button onClick={(e) => { e.stopPropagation(); addDaysToCustomer(firstBot.id); }} className="w-full flex items-center gap-2 px-4 py-3 text-sm text-slate-700 hover:bg-slate-50 hover:text-violet-600 transition-colors">
                                                        <PlusCircle size={16} /> Dar Dias de Cortesia
                                                    </button>
                                                    <div className="h-px bg-slate-100"></div>
                                                    {firstBot.status !== 'BANNED' ? (
                                                        <button onClick={(e) => { e.stopPropagation(); changeCustomerStatus(firstBot.id, 'BANNED'); }} className="w-full flex items-center gap-2 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors">
                                                            <Lock size={16} /> Bloquear Acesso
                                                        </button>
                                                    ) : (
                                                        <button onClick={(e) => { e.stopPropagation(); changeCustomerStatus(firstBot.id, 'ACTIVE'); }} className="w-full flex items-center gap-2 px-4 py-3 text-sm text-green-600 hover:bg-green-50 transition-colors">
                                                            <Unlock size={16} /> Desbloquear Cliente
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {/* MODAL DE NOVO CLIENTE */}
            {isUserModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
                    <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="font-bold text-slate-900 text-lg">Cadastrar Novo Cliente</h3>
                            <button onClick={() => setIsUserModalOpen(false)} className="text-slate-400 hover:text-red-500"><span className="text-xl leading-none">&times;</span></button>
                        </div>
                        <form onSubmit={handleCreateCustomer} className="p-6 space-y-4">
                            <div><label className="block text-xs font-bold text-slate-700 uppercase mb-1">Nome da Empresa</label><input required type="text" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-violet-500 outline-none" value={newUserData.tenantName} onChange={e => setNewUserData({ ...newUserData, tenantName: e.target.value })} /></div>
                            <div><label className="block text-xs font-bold text-slate-700 uppercase mb-1">Proprietário</label><input required type="text" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-violet-500 outline-none" value={newUserData.name} onChange={e => setNewUserData({ ...newUserData, name: e.target.value })} /></div>
                            <div><label className="block text-xs font-bold text-slate-700 uppercase mb-1">E-mail</label><input required type="email" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-violet-500 outline-none" value={newUserData.email} onChange={e => setNewUserData({ ...newUserData, email: e.target.value })} /></div>
                            <div><label className="block text-xs font-bold text-slate-700 uppercase mb-1">Senha</label><input required type="text" minLength={6} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-violet-500 outline-none font-mono" value={newUserData.password} onChange={e => setNewUserData({ ...newUserData, password: e.target.value })} /></div>
                            <div className="pt-4 flex gap-3">
                                <button type="button" onClick={() => setIsUserModalOpen(false)} className="flex-1 py-2.5 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors">Cancelar</button>
                                <button type="submit" disabled={isCreatingUser} className="flex-1 py-2.5 rounded-xl font-bold text-white bg-violet-600 hover:bg-violet-700 flex justify-center items-center">
                                    {isCreatingUser ? <Loader2 className="animate-spin" size={20} /> : 'Salvar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL CONFIGURAÇÃO GOD MODE */}
            {isBotModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 animate-in fade-in">
                    <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 flex flex-col max-h-[90vh]">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-2xl">
                            <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2"><Bot className="text-violet-600" /> Configuração do Agente (God Mode)</h3>
                            <button onClick={() => setIsBotModalOpen(false)} className="text-slate-400 hover:text-red-500"><span className="text-2xl leading-none">&times;</span></button>
                        </div>
                        
                        <div className="p-6 overflow-y-auto flex-1">
                            {/* DROPDOWN DE SELEÇÃO DE BOTS */}
                            <div className="bg-violet-50 p-4 rounded-xl border border-violet-200 mb-6">
                                <label className="block text-xs font-bold text-violet-800 uppercase mb-2">Qual Bot deste cliente deseja configurar?</label>
                                <select
                                    className="w-full border border-violet-300 rounded-lg px-3 py-2 text-sm focus:border-violet-500 outline-none bg-white text-slate-800 font-bold shadow-sm"
                                    value={selectedBotTenantId || ''}
                                    onChange={(e) => {
                                        const bot = customerBots.find(b => b.id === e.target.value);
                                        if (bot) selectBotForForm(bot); // Troca e zera a impressora
                                    }}
                                >
                                    {customerBots.map((bot, index) => (
                                        <option key={bot.id} value={bot.id}>
                                            {bot.name || `Bot sem nome ${index + 1}`} (ID: {bot.id.slice(0, 8)}...)
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* 🚀 BLOCO DA IMPRESSORA ADICIONADO AQUI */}
                            <div className="bg-violet-50 p-5 rounded-xl border border-violet-100 mb-6 shadow-sm">
                                <h4 className="text-sm font-bold text-violet-900 flex items-center gap-2 mb-2">
                                    <Printer size={18} className="text-violet-600" /> Agente de Impressão Local
                                </h4>
                                <div className="flex gap-2">
                                    <input
                                        readOnly
                                        type="text"
                                        className="flex-1 bg-white border border-violet-200 rounded-lg px-3 py-2 text-sm text-slate-600 font-mono outline-none shadow-sm"
                                        value={printerToken || 'Nenhum token gerado nesta sessão...'}
                                    />
                                    {printerToken ? (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                navigator.clipboard.writeText(printerToken);
                                                toast({ title: 'Copiado!', className: 'bg-slate-800 text-white' });
                                            }}
                                            className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-bold transition-colors text-xs shadow-sm"
                                        >
                                            <Copy size={14} /> Copiar
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={handleGeneratePrinterToken}
                                            disabled={isGeneratingPrinter}
                                            className="bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-bold transition-colors min-w-[120px] justify-center text-xs shadow-sm"
                                        >
                                            {isGeneratingPrinter ? <Loader2 className="animate-spin" size={14} /> : 'Gerar Token'}
                                        </button>
                                    )}
                                </div>
                                <p className="text-[10px] text-violet-700 mt-2">Copie e cole este token no aplicativo Windows do cliente (não fica salvo no BD).</p>
                            </div>
                            {/* FIM DO BLOCO DA IMPRESSORA */}


                            <form id="bot-config-form" onSubmit={handleSaveBotConfig} className="space-y-6">
                                <div className="bg-slate-100 p-4 rounded-xl border border-slate-200">
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Chave da API (Para usar no n8n)</label>
                                    <div className="flex gap-2">
                                        <input readOnly type="text" className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-500 font-mono outline-none" value={currentApiKey} />
                                        <button type="button" onClick={copyApiKey} className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-4 py-2 rounded-lg flex items-center gap-2 font-bold transition-colors"><Copy size={16} /> Copiar</button>
                                        
                                        {/* BOTÃO DE REGERAR */}
                                        <button 
                                            type="button" 
                                            onClick={regenerateApiKey} 
                                            className="bg-red-100 hover:bg-red-200 text-red-700 px-3 py-2 rounded-lg flex items-center gap-2 font-bold transition-colors" 
                                            title="Gerar Nova Chave"
                                        >
                                            <RefreshCw size={16} />
                                        </button>
                                    </div>
                                    <p className="text-[11px] text-slate-500 mt-2">Use esta chave no Header <code className="bg-slate-200 px-1 rounded">x-api-key</code> do nó HTTP Request do n8n.</p>
                                </div>
                                
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Webhook URL</label>
                                    <input type="url" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-violet-500 outline-none font-mono" value={botFormData.webhookUrl} onChange={e => setBotFormData({ ...botFormData, webhookUrl: e.target.value })} />
                                </div>

                               {/* 🚀 CAMPO DE TOKEN DO WEBHOOK N8N COM BOTÕES */}
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Token do n8n (Header Auth)</label>
                                    <div className="flex gap-2">
                                        <input 
                                            type="text" 
                                            placeholder="Ex: sf-token-123..." 
                                            className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-violet-500 outline-none font-mono" 
                                            value={botFormData.n8nWebhookToken} 
                                            onChange={e => setBotFormData({ ...botFormData, n8nWebhookToken: e.target.value })} 
                                        />
                                        <button 
                                            type="button" 
                                            onClick={() => {
                                                navigator.clipboard.writeText(botFormData.n8nWebhookToken || '');
                                                toast({ title: 'Token copiado!', className: 'bg-slate-800 text-white' });
                                            }} 
                                            className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-4 py-2 rounded-lg flex items-center gap-2 font-bold transition-colors"
                                        >
                                            <Copy size={16} /> Copiar
                                        </button>
                                        <button 
                                            type="button" 
                                            onClick={generateN8nToken} 
                                            className="bg-violet-100 hover:bg-violet-200 text-violet-700 px-3 py-2 rounded-lg flex items-center gap-2 font-bold transition-colors" 
                                            title="Gerar Novo Token"
                                        >
                                            <RefreshCw size={16} />
                                        </button>
                                    </div>
                                    <p className="text-[11px] text-slate-500 mt-1">Token de segurança para autorizar os disparos do sistema para a URL do Webhook do n8n.</p>
                                </div>
                                {/* --------------------------------------- */}

                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Gemini API Key</label>
                                    <input type="text" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-violet-500 outline-none font-mono" value={botFormData.geminiApiKey} onChange={e => setBotFormData({ ...botFormData, geminiApiKey: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Prompt de Sistema</label>
                                    <textarea rows={10} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-violet-500 outline-none resize-y" value={botFormData.geminiPromptTemplate} onChange={e => setBotFormData({ ...botFormData, geminiPromptTemplate: e.target.value })}></textarea>
                                </div>
                            </form>
                        </div>
                        <div className="p-6 border-t border-slate-100 flex gap-3 bg-white rounded-b-2xl">
                            <button type="button" onClick={() => setIsBotModalOpen(false)} className="flex-1 py-3 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200">Cancelar</button>
                            <button type="submit" form="bot-config-form" disabled={isSavingBot} className="flex-1 py-3 rounded-xl font-bold text-white bg-violet-600 hover:bg-violet-700 flex justify-center items-center gap-2">
                                {isSavingBot ? <Loader2 className="animate-spin" size={20} /> : <><Save size={20} /> Salvar Configurações</>}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};