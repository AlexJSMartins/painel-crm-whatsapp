// src/pages/admin/AdminPlansTab.tsx
import React, { useState, useEffect } from 'react';
import { Plus, Save, Loader2, Package, Clock, DollarSign, Trash2, Bot, Link } from 'lucide-react';
import api from '../../services/api';
import { toast } from '../../ui/use-toast';

export const AdminPlansTab = ({ adminSecret }: { adminSecret: string }) => {
    const [plans, setPlans] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isCreating, setIsCreating] = useState(false);
    
    // Campos do formulário de criação de plano
    const [formData, setFormData] = useState({ 
        name: '', 
        kiwifyProductId: '', 
        durationDays: 30, 
        price: 0, 
        active: true,
        maxBots: 1,            
        hasAutomation: false   
    });

    const getHeaders = () => ({ 'painel-adm': adminSecret });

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

    useEffect(() => {
        fetchPlans();
    }, []);

    const handleCreatePlan = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsCreating(true);
        try {
            await api.post('/saas-plans', formData, { headers: getHeaders() });
            toast({ title: 'Plano Criado!', className: 'bg-green-600 text-white' });
            // Reseta o form
            setFormData({ name: '', kiwifyProductId: '', durationDays: 30, price: 0, active: true, maxBots: 1, hasAutomation: false });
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

    return (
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

                    {/*CAMPOS DE LIMITES DE BOT */}
                    <div className="pt-4 border-t border-slate-100 space-y-4">
                        <div>
                            <label className="text-xs font-bold text-slate-700 uppercase mb-1 flex items-center gap-1"><Bot size={14}/> Limite de Bots (Telefones)</label>
                            <input required type="number" min="1" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-violet-500 outline-none" value={formData.maxBots} onChange={e => setFormData({ ...formData, maxBots: parseInt(e.target.value) })} />
                        </div>
                        
                        <label className="flex items-center gap-3 cursor-pointer p-3 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
                            <input 
                                type="checkbox" 
                                className="w-5 h-5 accent-violet-600 rounded" 
                                checked={formData.hasAutomation} 
                                onChange={e => setFormData({ ...formData, hasAutomation: e.target.checked })}
                            />
                            <div className="flex flex-col">
                                <span className="text-sm font-bold text-slate-800 flex items-center gap-1"><Link size={14}/> Libera Webhooks / n8n?</span>
                                <span className="text-[10px] text-slate-500">Dá acesso à aba de Integração Avançada.</span>
                            </div>
                        </label>
                    </div>

                    <button disabled={isCreating} type="submit" className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 rounded-lg flex justify-center items-center gap-2 mt-6">
                        {isCreating ? <Loader2 className="animate-spin" size={18} /> : <><Save size={18} /> Salvar Plano</>}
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
                                    
                                    {/* MOSTRA OS LIMITES CADASTRADOS */}
                                    <div className="flex gap-2 pt-2 border-t border-slate-100 mt-2">
                                        <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-1 rounded-full font-bold">
                                            {plan.maxBots} Bot(s)
                                        </span>
                                        <span className={`text-[10px] px-2 py-1 rounded-full font-bold ${plan.hasAutomation ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-400'}`}>
                                            {plan.hasAutomation ? 'Com n8n' : 'Sem Automação'}
                                        </span>
                                    </div>
                                </div>
                                <div className="absolute bottom-4 right-4">
                                    <button onClick={() => handleDeletePlan(plan.id)} className="text-red-400 hover:text-red-600 hover:bg-red-50 p-2 rounded transition-colors" title="Deletar Plano">
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};