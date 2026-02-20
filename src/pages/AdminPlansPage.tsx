import React, { useState, useEffect } from 'react';
import {
    ShieldAlert,
    Plus,
    Trash2,
    Save,
    Loader2,
    Package,
    Clock,
    DollarSign,
    Users,
    Calendar,
    Lock,
    Unlock,
    PlusCircle,
    MoreVertical,
    Bot,         // ⬅️ NOVO ÍCONE
    Copy         // ⬅️ NOVO ÍCONE
} from 'lucide-react';
import api from '../services/api';
import { toast } from '../ui/use-toast';

interface SaaSPlan {
    id: string;
    name: string;
    kiwifyProductId: string;
    durationDays: number;
    price: number | null;
    active: boolean;
}

interface Customer {
    id: string;
    name: string;
    email: string;
    createdAt: string;
    tenant: {
        id: string;
        status: string;
        planType: string | null;
        expiresAt: string | null;
        kiwifyId: string | null;
        // ⬇️ NOVOS CAMPOS DA API
        geminiPromptTemplate?: string;
        webhookUrl?: string;
        geminiApiKey?: string;
        apiKey?: string;
    } | null;
}

export const AdminPlansPage = () => {
    // --- ESTADOS DE AUTENTICAÇÃO E NAVEGAÇÃO ---
    const [adminSecret, setAdminSecret] = useState(sessionStorage.getItem('adminSecret') || '');
    const [isAuthenticated, setIsAuthenticated] = useState(!!sessionStorage.getItem('adminSecret'));
    const [isCheckingAuth, setIsCheckingAuth] = useState(false);
    const [activeTab, setActiveTab] = useState<'plans' | 'customers'>('plans');

    // --- ESTADOS DE DADOS ---
    const [plans, setPlans] = useState<SaaSPlan[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    // --- ESTADOS DO FORMULÁRIO PLANO ---
    const [isCreating, setIsCreating] = useState(false);
    const [formData, setFormData] = useState({ name: '', kiwifyProductId: '', durationDays: 30, price: 0, active: true });

    // --- ESTADOS DE AÇÃO CLIENTE (Dropdown e Loading) ---
    const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
    const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);

    // --- ESTADOS DE CRIAÇÃO DE CLIENTE ---
    const [isUserModalOpen, setIsUserModalOpen] = useState(false);
    const [isCreatingUser, setIsCreatingUser] = useState(false);
    const [newUserData, setNewUserData] = useState({
        name: '', email: '', tenantName: '', password: ''
    });

    // =========================================================
    // ⬇️ NOVOS ESTADOS PARA CONFIGURAÇÃO DO BOT
    // =========================================================
    const [isBotModalOpen, setIsBotModalOpen] = useState(false);
    const [isSavingBot, setIsSavingBot] = useState(false);
    const [selectedBotTenantId, setSelectedBotTenantId] = useState<string | null>(null);
    const [currentApiKey, setCurrentApiKey] = useState(''); // Guarda a chave para o botão copiar
    const [botFormData, setBotFormData] = useState({
        geminiPromptTemplate: '',
        webhookUrl: '',
        geminiApiKey: ''
    });

    const getHeaders = () => ({ 'painel-adm': adminSecret });

    useEffect(() => {
        if (!isAuthenticated) return;
        if (activeTab === 'plans') fetchPlans();
        if (activeTab === 'customers') fetchCustomers();
    }, [isAuthenticated, activeTab]);

    // =========================================================
    // FUNÇÕES DA API
    // =========================================================
    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsCheckingAuth(true);
        try {
            await api.get('/saas-plans', { headers: { 'painel-adm': adminSecret } });
            sessionStorage.setItem('adminSecret', adminSecret);
            setIsAuthenticated(true);
            toast({ title: 'Acesso Liberado', className: 'bg-green-600 text-white' });
        } catch (error) {
            toast({ title: 'Acesso Negado', description: 'Chave mestra incorreta.', variant: 'destructive' });
            setAdminSecret('');
        } finally {
            setIsCheckingAuth(false);
        }
    };

    const handleLogout = () => {
        sessionStorage.removeItem('adminSecret');
        setIsAuthenticated(false);
        setAdminSecret('');
        setPlans([]);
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
            toast({
                title: 'Erro ao criar',
                description: error.response?.data?.message || 'Erro desconhecido',
                variant: 'destructive'
            });
        } finally {
            setIsCreatingUser(false);
        }
    };

    const fetchPlans = async () => {
        setIsLoading(true);
        try {
            const res = await api.get('/saas-plans', { headers: getHeaders() });
            setPlans(res.data);
        } catch (error) {
            toast({ title: 'Erro ao carregar planos', variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    };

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

    const handleCreatePlan = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsCreating(true);
        try {
            await api.post('/saas-plans', formData, { headers: getHeaders() });
            toast({ title: 'Plano Criado!', className: 'bg-green-600 text-white' });
            setFormData({ name: '', kiwifyProductId: '', durationDays: 30, price: 0, active: true });
            fetchPlans();
        } catch (error: any) {
            toast({ title: 'Erro ao criar', description: error.response?.data?.message, variant: 'destructive' });
        } finally {
            setIsCreating(false);
        }
    };

    const handleDeletePlan = async (id: string) => {
        if (!window.confirm('Tem certeza que deseja deletar este plano?')) return;
        try {
            await api.delete(`/saas-plans/${id}`, { headers: getHeaders() });
            toast({ title: 'Plano Deletado' });
            setPlans(plans.filter(p => p.id !== id));
        } catch (error) {
            toast({ title: 'Erro ao deletar', variant: 'destructive' });
        }
    };

    // =========================================================
    // FUNÇÕES DE AÇÃO DO CLIENTE
    // =========================================================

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
            toast({ title: `${days} dias adicionados com sucesso!`, className: 'bg-green-600 text-white' });
            fetchCustomers();
        } catch (error) {
            toast({ title: 'Erro ao adicionar dias', variant: 'destructive' });
        } finally {
            setActionLoadingId(null);
            setOpenDropdownId(null);
        }
    };

    // =========================================================
    // ⬇️ NOVAS FUNÇÕES DO BOT
    // =========================================================
    const openBotConfig = (customer: Customer) => {
        if (!customer.tenant) return;
        setSelectedBotTenantId(customer.tenant.id);
        
        // Preenche o formulário com os dados que vieram do banco
        setBotFormData({
            geminiPromptTemplate: customer.tenant.geminiPromptTemplate || '',
            webhookUrl: customer.tenant.webhookUrl || '',
            geminiApiKey: customer.tenant.geminiApiKey || ''
        });
        setCurrentApiKey(customer.tenant.apiKey || 'Chave não gerada');
        
        setIsBotModalOpen(true);
        setOpenDropdownId(null); // Fecha o menu dropdown
    };

    const handleSaveBotConfig = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedBotTenantId) return;

        setIsSavingBot(true);
        try {
            await api.patch(`/admin/customers/${selectedBotTenantId}/bot-config`, botFormData, { headers: getHeaders() });
            toast({ title: 'Configurações de IA salvas com sucesso!', className: 'bg-green-600 text-white' });
            setIsBotModalOpen(false);
            fetchCustomers(); // Atualiza a tabela para refletir as mudanças
        } catch (error) {
            toast({ title: 'Erro ao salvar configurações do Bot', variant: 'destructive' });
        } finally {
            setIsSavingBot(false);
        }
    };

    const copyApiKey = () => {
        navigator.clipboard.writeText(currentApiKey);
        toast({ title: 'Chave copiada para a área de transferência!', className: 'bg-slate-800 text-white' });
    };

    // =========================================================
    // HELPERS DE UI
    // =========================================================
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

    // =========================================================================
    // TELA DE LOGIN
    // =========================================================================
    if (!isAuthenticated) {
        return (
            <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
                <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl w-full max-w-md shadow-2xl animate-in fade-in zoom-in-95">
                    <div className="flex justify-center mb-6">
                        <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center border border-red-500/20">
                            <ShieldAlert className="w-8 h-8 text-red-500" />
                        </div>
                    </div>
                    <h2 className="text-2xl font-bold text-white text-center mb-2">Painel Restrito</h2>
                    <p className="text-slate-400 text-center text-sm mb-8">Digite a Chave Mestra para gerenciar os planos.</p>

                    <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                            <input
                                type="password"
                                placeholder="ADMIN_SECRET_KEY..."
                                className="w-full bg-slate-950 border border-slate-700 text-white px-4 py-3 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none"
                                value={adminSecret}
                                onChange={(e) => setAdminSecret(e.target.value)}
                                autoFocus
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={isCheckingAuth || !adminSecret}
                            className="w-full bg-violet-600 hover:bg-violet-700 text-white font-bold py-3 rounded-xl transition-colors disabled:opacity-50 flex justify-center items-center"
                        >
                            {isCheckingAuth ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Acessar Painel'}
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    // =========================================================================
    // TELA DO PAINEL
    // =========================================================================
    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-12" onClick={() => setOpenDropdownId(null)}>
            <div className="max-w-6xl mx-auto space-y-8">

                {/* HEADER & TABS */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                            <ShieldAlert className="text-violet-600" /> Super Admin
                        </h1>
                        <button onClick={handleLogout} className="text-sm font-medium text-red-500 hover:text-red-700">Sair</button>
                    </div>

                    <div className="flex gap-4 border-b border-slate-200">
                        <button
                            onClick={() => setActiveTab('plans')}
                            className={`pb-3 px-2 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'plans' ? 'border-violet-600 text-violet-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                        >
                            <Package size={16} /> Planos Kiwify
                        </button>
                        <button
                            onClick={() => setActiveTab('customers')}
                            className={`pb-3 px-2 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'customers' ? 'border-violet-600 text-violet-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                        >
                            <Users size={16} /> Meus Clientes
                        </button>
                    </div>
                </div>

                {/* =====================================================================
                    ABA: PLANOS DA KIWIFY
                ===================================================================== */}
                {activeTab === 'plans' && (
                    <div className="grid md:grid-cols-3 gap-8 items-start animate-in fade-in">
                        {/* FORMULÁRIO DE PLANOS */}
                        <div className="md:col-span-1 bg-white p-6 rounded-2xl shadow-sm border border-slate-200 sticky top-6">
                            <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                                <Plus size={20} className="text-violet-600" /> Cadastrar Plano
                            </h2>
                            <form onSubmit={handleCreatePlan} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Nome do Plano</label>
                                    <input required type="text" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-violet-500 outline-none" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">ID Produto Kiwify</label>
                                    <input required type="text" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-violet-500 outline-none font-mono" value={formData.kiwifyProductId} onChange={e => setFormData({ ...formData, kiwifyProductId: e.target.value })} />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Dias</label>
                                        <input required type="number" min="1" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" value={formData.durationDays} onChange={e => setFormData({ ...formData, durationDays: parseInt(e.target.value) })} />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Valor</label>
                                        <input type="number" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" value={formData.price} onChange={e => setFormData({ ...formData, price: parseFloat(e.target.value) })} />
                                    </div>
                                </div>
                                <button disabled={isCreating} type="submit" className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 rounded-lg flex justify-center items-center gap-2 mt-6">
                                    {isCreating ? <Loader2 className="animate-spin" size={18} /> : <><Save size={18} /> Salvar</>}
                                </button>
                            </form>
                        </div>

                        {/* LISTA DE PLANOS */}
                        <div className="md:col-span-2 space-y-4">
                            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-4">
                                <Package size={20} className="text-violet-600" /> Planos Cadastrados no Banco
                            </h2>

                            {isLoading ? (
                                <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 text-violet-600 animate-spin" /></div>
                            ) : plans.length === 0 ? (
                                <div className="bg-white p-12 rounded-2xl border border-dashed border-slate-300 text-center text-slate-500">
                                    Nenhum plano cadastrado. Adicione o primeiro plano ao lado.
                                </div>
                            ) : (
                                <div className="grid sm:grid-cols-2 gap-4">
                                    {plans.map(plan => (
                                        <div key={plan.id} className={`bg-white p-5 rounded-2xl border shadow-sm relative ${plan.active ? 'border-slate-200' : 'border-red-200 opacity-70'}`}>
                                            {!plan.active && <span className="absolute top-3 right-3 bg-red-100 text-red-600 text-[10px] font-bold px-2 py-0.5 rounded">INATIVO</span>}
                                            <h3 className="font-bold text-lg text-slate-900 mb-1">{plan.name}</h3>
                                            <div className="space-y-2 mb-4">
                                                <div className="flex items-center gap-2 text-sm text-slate-600 bg-slate-50 p-2 rounded-lg font-mono">
                                                    <span className="text-[10px] uppercase font-bold text-slate-400">ID Kiwify:</span>
                                                    {plan.kiwifyProductId}
                                                </div>
                                                <div className="flex gap-4">
                                                    <div className="flex items-center gap-1 text-sm text-slate-600">
                                                        <Clock size={14} className="text-violet-500" /> {plan.durationDays} dias
                                                    </div>
                                                    <div className="flex items-center gap-1 text-sm text-slate-600">
                                                        <DollarSign size={14} className="text-green-500" /> R$ {plan.price || '0,00'}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex justify-end pt-3 border-t border-slate-100 mt-2">
                                                <button
                                                    onClick={() => handleDeletePlan(plan.id)}
                                                    className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded transition-colors"
                                                    title="Deletar Plano"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* =====================================================================
                    ABA: CLIENTES (CRM) COM AÇÕES
                ===================================================================== */}
                {activeTab === 'customers' && (
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-visible animate-in fade-in pb-20">
                        <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
                            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                <Users size={20} className="text-violet-600" /> Base de Clientes
                            </h2>
                            <span className="bg-violet-100 text-violet-800 text-xs font-bold px-3 py-1 rounded-full">
                                Total: {customers.length}
                            </span>
                            <button
                                onClick={() => setIsUserModalOpen(true)}
                                className="bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors shadow-sm"
                            >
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
                                        customers.map((customer) => (
                                            <tr key={customer.id} className="hover:bg-slate-50/50 transition-colors">
                                                <td className="p-4">
                                                    <p className="font-bold text-slate-900">{customer.name}</p>
                                                    <p className="text-xs text-slate-500">{customer.email}</p>
                                                </td>
                                                <td className="p-4">
                                                    {getStatusBadge(customer.tenant?.status)}
                                                </td>
                                                <td className="p-4">
                                                    <div className="flex items-center gap-1.5 text-slate-600">
                                                        <Calendar size={14} />
                                                        <span className={new Date(customer.tenant?.expiresAt || '') < new Date() ? 'text-red-500 font-bold' : ''}>
                                                            {formatDate(customer.tenant?.expiresAt)}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="p-4 text-right relative">
                                                    {/* BOTÃO DO MENU */}
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setOpenDropdownId(openDropdownId === customer.id ? null : customer.id);
                                                        }}
                                                        disabled={actionLoadingId === customer.tenant?.id}
                                                        className="p-2 text-slate-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
                                                    >
                                                        {actionLoadingId === customer.tenant?.id ? <Loader2 size={18} className="animate-spin" /> : <MoreVertical size={18} />}
                                                    </button>

                                                    {/* DROPDOWN DE AÇÕES */}
                                                    {openDropdownId === customer.id && customer.tenant && (
                                                        <div className="absolute right-8 top-10 w-56 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden text-left animate-in fade-in zoom-in-95">

                                                            {/* ⬇️ NOVO BOTÃO: CONFIGURAR BOT */}
                                                            <button
                                                                onClick={(e) => { e.stopPropagation(); openBotConfig(customer); }}
                                                                className="w-full flex items-center gap-2 px-4 py-3 text-sm text-slate-700 hover:bg-slate-50 hover:text-violet-600 transition-colors font-semibold"
                                                            >
                                                                <Bot size={16} /> Configurar IA / n8n
                                                            </button>
                                                            
                                                            <div className="h-px bg-slate-100"></div>

                                                            <button
                                                                onClick={(e) => { e.stopPropagation(); addDaysToCustomer(customer.tenant!.id); }}
                                                                className="w-full flex items-center gap-2 px-4 py-3 text-sm text-slate-700 hover:bg-slate-50 hover:text-violet-600 transition-colors"
                                                            >
                                                                <PlusCircle size={16} /> Dar Dias de Cortesia
                                                            </button>

                                                            <div className="h-px bg-slate-100"></div>

                                                            {customer.tenant.status !== 'BANNED' ? (
                                                                <button
                                                                    onClick={(e) => { e.stopPropagation(); changeCustomerStatus(customer.tenant!.id, 'BANNED'); }}
                                                                    className="w-full flex items-center gap-2 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors"
                                                                >
                                                                    <Lock size={16} /> Bloquear Acesso
                                                                </button>
                                                            ) : (
                                                                <button
                                                                    onClick={(e) => { e.stopPropagation(); changeCustomerStatus(customer.tenant!.id, 'ACTIVE'); }}
                                                                    className="w-full flex items-center gap-2 px-4 py-3 text-sm text-green-600 hover:bg-green-50 transition-colors"
                                                                >
                                                                    <Unlock size={16} /> Desbloquear Cliente
                                                                </button>
                                                            )}
                                                        </div>
                                                    )}
                                                </td>
                                            </tr>
                                        ))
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
                                        <button onClick={() => setIsUserModalOpen(false)} className="text-slate-400 hover:text-red-500">
                                            <span className="text-xl leading-none">&times;</span>
                                        </button>
                                    </div>
                                    <form onSubmit={handleCreateCustomer} className="p-6 space-y-4">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Nome da Empresa</label>
                                            <input required type="text" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-violet-500 outline-none" placeholder="Ex: Pizzaria do Mario" value={newUserData.tenantName} onChange={e => setNewUserData({ ...newUserData, tenantName: e.target.value })} />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Nome do Proprietário</label>
                                            <input required type="text" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-violet-500 outline-none" placeholder="Ex: Mario Bros" value={newUserData.name} onChange={e => setNewUserData({ ...newUserData, name: e.target.value })} />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">E-mail de Login</label>
                                            <input required type="email" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-violet-500 outline-none" placeholder="mario@pizzaria.com" value={newUserData.email} onChange={e => setNewUserData({ ...newUserData, email: e.target.value })} />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Senha Inicial</label>
                                            <input required type="text" minLength={6} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-violet-500 outline-none font-mono" placeholder="Senha provisória" value={newUserData.password} onChange={e => setNewUserData({ ...newUserData, password: e.target.value })} />
                                        </div>
                                        <div className="pt-4 flex gap-3">
                                            <button type="button" onClick={() => setIsUserModalOpen(false)} className="flex-1 py-2.5 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors">Cancelar</button>
                                            <button type="submit" disabled={isCreatingUser} className="flex-1 py-2.5 rounded-xl font-bold text-white bg-violet-600 hover:bg-violet-700 transition-colors flex justify-center items-center">
                                                {isCreatingUser ? <Loader2 className="animate-spin" size={20} /> : 'Salvar Cliente'}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        )}

                        {/* =========================================================
                            ⬇️ NOVO MODAL: CONFIGURAÇÃO DE IA E N8N
                        ========================================================= */}
                        {isBotModalOpen && (
                            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 animate-in fade-in">
                                <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 flex flex-col max-h-[90vh]">
                                    <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-2xl">
                                        <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                                            <Bot className="text-violet-600" /> Configuração do Agente (God Mode)
                                        </h3>
                                        <button onClick={() => setIsBotModalOpen(false)} className="text-slate-400 hover:text-red-500 transition-colors">
                                            <span className="text-2xl leading-none">&times;</span>
                                        </button>
                                    </div>

                                    <div className="p-6 overflow-y-auto flex-1">
                                        <form id="bot-config-form" onSubmit={handleSaveBotConfig} className="space-y-6">
                                            
                                            {/* Chave de API de Integração (ReadOnly) */}
                                            <div className="bg-slate-100 p-4 rounded-xl border border-slate-200">
                                                <label className="block text-xs font-bold text-slate-700 uppercase mb-2">
                                                    Chave da API (Para usar no n8n)
                                                </label>
                                                <div className="flex gap-2">
                                                    <input 
                                                        readOnly 
                                                        type="text" 
                                                        className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-500 font-mono outline-none" 
                                                        value={currentApiKey} 
                                                    />
                                                    <button 
                                                        type="button" 
                                                        onClick={copyApiKey}
                                                        className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-4 py-2 rounded-lg flex items-center gap-2 font-bold transition-colors"
                                                    >
                                                        <Copy size={16} /> Copiar
                                                    </button>
                                                </div>
                                                <p className="text-[11px] text-slate-500 mt-2">Use esta chave no Header <code className="bg-slate-200 px-1 rounded">x-api-key</code> do nó HTTP Request do n8n.</p>
                                            </div>

                                            {/* Webhook do n8n */}
                                            <div>
                                                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Webhook URL (Onde o sistema vai avisar o n8n)</label>
                                                <input 
                                                    type="url" 
                                                    placeholder="https://n8n.suaempresa.com/webhook/..."
                                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-violet-500 outline-none font-mono" 
                                                    value={botFormData.webhookUrl} 
                                                    onChange={e => setBotFormData({ ...botFormData, webhookUrl: e.target.value })} 
                                                />
                                            </div>

                                            {/* Gemini API Key */}
                                            <div>
                                                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Gemini API Key (Específica deste cliente)</label>
                                                <input 
                                                    type="text" 
                                                    placeholder="AIzaSy..."
                                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-violet-500 outline-none font-mono" 
                                                    value={botFormData.geminiApiKey} 
                                                    onChange={e => setBotFormData({ ...botFormData, geminiApiKey: e.target.value })} 
                                                />
                                            </div>

                                            {/* Prompt do Gemini */}
                                            <div>
                                                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Prompt de Sistema (Gemini)</label>
                                                <p className="text-xs text-slate-500 mb-2">Instrua a IA sobre como vender ou como disparar as tags <code className="bg-slate-100 text-violet-600 px-1 rounded">[ACAO:...]</code> para o n8n.</p>
                                                <textarea 
                                                    rows={10}
                                                    placeholder="Você é o atendente..."
                                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-violet-500 outline-none resize-y" 
                                                    value={botFormData.geminiPromptTemplate} 
                                                    onChange={e => setBotFormData({ ...botFormData, geminiPromptTemplate: e.target.value })} 
                                                ></textarea>
                                            </div>
                                        </form>
                                    </div>

                                    <div className="p-6 border-t border-slate-100 flex gap-3 bg-white rounded-b-2xl">
                                        <button 
                                            type="button" 
                                            onClick={() => setIsBotModalOpen(false)} 
                                            className="flex-1 py-3 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
                                        >
                                            Cancelar
                                        </button>
                                        <button 
                                            type="submit" 
                                            form="bot-config-form"
                                            disabled={isSavingBot} 
                                            className="flex-1 py-3 rounded-xl font-bold text-white bg-violet-600 hover:bg-violet-700 transition-colors flex justify-center items-center gap-2"
                                        >
                                            {isSavingBot ? <Loader2 className="animate-spin" size={20} /> : <><Save size={20} /> Salvar Configurações</>}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                    </div>
                )}
            </div>
        </div>
    );
};