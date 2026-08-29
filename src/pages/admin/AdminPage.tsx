// src/pages/admin/AdminPage.tsx
import React, { useState } from 'react';
import { ShieldAlert, Loader2, Package, Users } from 'lucide-react';
import api from '../../services/api';
import { toast } from '../../ui/use-toast';

// Importa os sub-componentes
import { AdminPlansTab } from './AdminPlansTab';
import { AdminCustomersTab } from './AdminCustomersTab';

export const AdminPage = () => {
    const [adminSecret, setAdminSecret] = useState(sessionStorage.getItem('adminSecret') || '');
    const [isAuthenticated, setIsAuthenticated] = useState(!!sessionStorage.getItem('adminSecret'));
    const [isCheckingAuth, setIsCheckingAuth] = useState(false);
    const [activeTab, setActiveTab] = useState<'plans' | 'customers'>('plans');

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
    };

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
                        <input
                            type="password"
                            placeholder="ADMIN_SECRET_KEY..."
                            className="w-full bg-slate-950 border border-slate-700 text-white px-4 py-3 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none"
                            value={adminSecret}
                            onChange={(e) => setAdminSecret(e.target.value)}
                            autoFocus
                        />
                        <button type="submit" disabled={isCheckingAuth || !adminSecret} className="w-full bg-violet-600 hover:bg-violet-700 text-white font-bold py-3 rounded-xl flex justify-center items-center">
                            {isCheckingAuth ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Acessar Painel'}
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-12">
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
                        <button onClick={() => setActiveTab('plans')} className={`pb-3 px-2 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'plans' ? 'border-violet-600 text-violet-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                            <Package size={16} /> Planos Kiwify
                        </button>
                        <button onClick={() => setActiveTab('customers')} className={`pb-3 px-2 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'customers' ? 'border-violet-600 text-violet-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                            <Users size={16} /> Meus Clientes
                        </button>
                    </div>
                </div>

                {/* RENDERIZA A ABA SELECIONADA */}
                {activeTab === 'plans' && <AdminPlansTab adminSecret={adminSecret} />}
                {activeTab === 'customers' && <AdminCustomersTab adminSecret={adminSecret} />}
            </div>
        </div>
    );
};