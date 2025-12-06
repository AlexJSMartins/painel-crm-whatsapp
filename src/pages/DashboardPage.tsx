// src/pages/DashboardPage.tsx

import React, { useEffect, useState } from 'react';
import { MessageSquare, Users, Clock, AlertCircle, Calendar, Filter } from 'lucide-react'; // Adicionei Calendar
import { ProfilePicture } from '../components/ProfilePicture';

const API_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3000';

// Tipos
interface DashboardContact {
  id: string;
  name: string | null;
  waId: string;
  lastMessageAt: string;
  lastUserMessage: string | null;
  tags: string[];
  botStatus: 'ACTIVE' | 'PAUSED';
  profilePic?: string | null;
}

interface DashboardStats {
  totalConversations: number;
  newContactsPeriod: number; // Mudamos de "Today" para "Period" para refletir o filtro
  unassignedChats: number;
  avgResponseTime: string;
}

export const DashboardPage: React.FC = () => {
  // 1. Estado para armazenar TODOS os contatos (bruto)
  const [allContacts, setAllContacts] = useState<DashboardContact[]>([]);

  // 2. Estado para as estatísticas filtradas
  const [stats, setStats] = useState<DashboardStats>({
    totalConversations: 0,
    newContactsPeriod: 0,
    unassignedChats: 0,
    avgResponseTime: '0m 0s',
  });

  const [recentActivity, setRecentActivity] = useState<DashboardContact[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 3. Estado para o Filtro de Datas (Padrão: Últimos 30 dias)
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0],
  });

  // --- FUNÇÕES DE DATA ---

  const setQuickRange = (days: number) => {
    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const start = new Date();
    start.setHours(0, 0, 0, 0);

    if (days > 0) {
      start.setDate(end.getDate() - days);
    }

    setDateRange({
      start: start.toISOString().split('T')[0],
      end: end.toISOString().split('T')[0],
    });
  };
  // --- BUSCA INICIAL ---
  useEffect(() => {
    const fetchDashboardData = async () => {
      // 1. Recupera o token salvo no login
      const token = localStorage.getItem('crm_token');

      if (!token) {
        console.error("Sem token de autenticação");
        setIsLoading(false);
        return;
      }

      try {
        // 2. Adiciona o cabeçalho Authorization na requisição
        const response = await fetch(`${API_URL}/bot-actions/contacts`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` // <--- O SEGREDO ESTÁ AQUI
            }
        });

        if (response.status === 401) {
            // Se der 401 mesmo enviando token, o token expirou. Desloga o usuário.
            localStorage.removeItem('crm_token');
            localStorage.removeItem('crm_user');
            window.location.href = '/login';
            return;
        }

        if (!response.ok) throw new Error('Falha ao buscar dados');
        
        const contacts: DashboardContact[] = await response.json();
        setAllContacts(contacts); 
      } catch (error) {
        console.error("Erro ao carregar dashboard:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  

  // --- CÁLCULO REATIVO (Roda quando 'allContacts' ou 'dateRange' mudam) ---
  useEffect(() => {
    if (allContacts.length === 0) return;

    const startDate = new Date(`${dateRange.start}T00:00:00`);
    const endDate = new Date(`${dateRange.end}T23:59:59`); // Fim do dia

    // Filtra os contatos que tiveram atividade dentro do período selecionado
    const filteredContacts = allContacts.filter(c => {
      if (!c.lastMessageAt) return false;

      const contactDate = new Date(c.lastMessageAt.replace(' ', 'T'));

      return (
        !isNaN(contactDate.getTime()) &&
        contactDate >= startDate &&
        contactDate <= endDate
      );
    });

    // Estatísticas baseadas no FILTRO
    const totalConversations = filteredContacts.length;

    // Novos contatos (Considerando "Novo" como alguém que interagiu pela primeira vez no período)
    // Como não temos 'createdAt' na API ainda, usamos 'lastMessageAt' como proxy
    const newContactsPeriod = filteredContacts.length;

    // Chats sem tags (dentro do período filtrado)
    const unassignedChats = filteredContacts.filter(c => !c.tags || c.tags.length === 0).length;

    setStats({
      totalConversations,
      newContactsPeriod,
      unassignedChats,
      avgResponseTime: '2m 15s',
    });

    // Atualiza a tabela de recentes baseada no filtro também (opcional, mas faz sentido)
    setRecentActivity(filteredContacts.slice(0, 5));

  }, [allContacts, dateRange]);

  return (
    <div className="p-6 lg:p-10 h-full overflow-y-auto bg-slate-50 dark:bg-background-dark text-slate-800 dark:text-white">

      {/* PageHeading & Filtros */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6 mb-8">
        <div className="flex min-w-72 flex-col">
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Dashboard
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-base mt-1">
            Visão geral da performance do seu atendimento.
          </p>
        </div>

        {/* Área de Filtros */}
        <div className="flex flex-col sm:flex-row gap-3 bg-white dark:bg-background-dark p-2 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">

          {/* Atalhos Rápidos */}
          <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-700/50 rounded-lg">
            <button
              onClick={() => setQuickRange(0)}
              className="px-3 py-1.5 rounded-md text-sm font-medium transition-all hover:bg-white dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300 focus:bg-white dark:focus:bg-slate-600 shadow-sm focus:shadow"
            >
              Hoje
            </button>
            <button
              onClick={() => setQuickRange(7)}
              className="px-3 py-1.5 rounded-md text-sm font-medium transition-all hover:bg-white dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300 focus:bg-white dark:focus:bg-slate-600 shadow-sm focus:shadow"
            >
              7 Dias
            </button>
            <button
              onClick={() => setQuickRange(30)}
              className="px-3 py-1.5 rounded-md text-sm font-medium transition-all hover:bg-white dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300 focus:bg-white dark:focus:bg-slate-600 shadow-sm focus:shadow"
            >
              30 Dias
            </button>
          </div>

          <div className="w-px bg-slate-200 dark:bg-background-dark hidden sm:block"></div>

          {/* Seletor de Datas Personalizado */}
          <div className="flex items-center gap-2">
            <div className="relative">
              <input
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                className="pl-8 pr-2 py-1.5 bg-slate-50 dark:bg-background-dark border border-slate-200 dark:border-slate-600 rounded-lg text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <Filter className="absolute left-2 top-1/2 -translate-y-1/2 text-primary" size={14} />
            </div>
            <span className="text-slate-400">-</span>
            <div className="relative">
              <input
                type="date"
                value={dateRange.end}
                onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                className="pl-8 pr-2 py-1.5 bg-slate-50 dark:bg-background-dark border border-slate-200 dark:border-slate-600 rounded-lg text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <Filter className="absolute left-2 top-1/2 -translate-y-1/2 text-primary" size={14} />
            </div>
          </div>

        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

        {/* Card 1 */}
        <div className="bg-white dark:bg-background-dark p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-4">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400">
              <MessageSquare size={24} />
            </div>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-1">Conversas no Período</p>
          <h3 className="text-3xl font-bold text-slate-900 dark:text-white">
            {isLoading ? '...' : stats.totalConversations}
          </h3>
        </div>

        {/* Card 2 */}
        <div className="bg-white dark:bg-background-dark p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-4">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg text-purple-600 dark:text-purple-400">
              <Users size={24} />
            </div>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-1">Ativos no Período</p>
          <h3 className="text-3xl font-bold text-slate-900 dark:text-white">
            {isLoading ? '...' : stats.newContactsPeriod}
          </h3>
        </div>

        {/* Card 3 */}
        <div className="bg-white dark:bg-background-dark p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-4">
            <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg text-amber-600 dark:text-amber-400">
              <AlertCircle size={24} />
            </div>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-1">Sem Tags (Filtrado)</p>
          <h3 className="text-3xl font-bold text-slate-900 dark:text-white">
            {isLoading ? '...' : stats.unassignedChats}
          </h3>
        </div>

        {/* Card 4 */}
        <div className="bg-white dark:bg-background-dark p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-4">
            <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg text-emerald-600 dark:text-emerald-400">
              <Clock size={24} />
            </div>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-1">Tempo Médio</p>
          <h3 className="text-3xl font-bold text-slate-900 dark:text-white">
            {stats.avgResponseTime}
          </h3>
        </div>

      </div>

      {/* Charts Area (Placeholders) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        <div className="lg:col-span-2 p-6 bg-white dark:bg-background-dark border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">
            Volume de Conversas
          </h3>
          <div className="h-72 flex items-center justify-center bg-slate-50 dark:bg-background-dark/50 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-slate-400">
            <p className="text-sm">Gráfico de volume para o período de {new Date(dateRange.start).toLocaleDateString()} a {new Date(dateRange.end).toLocaleDateString()}</p>
          </div>
        </div>
        <div className="p-6 bg-white dark:bg-background-dark border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">
            Status dos Leads
          </h3>
          <div className="h-72 flex items-center justify-center bg-slate-50 dark:bg-background-dark/50 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-slate-400">
            (Gráfico de Pizza)
          </div>
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="mt-6 bg-white dark:bg-background-dark border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">
            Atividade no Período Selecionado
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 dark:bg-slate-700/30">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Contato</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Última Mensagem</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">Horário</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {isLoading ? (
                <tr><td colSpan={4} className="px-6 py-8 text-center text-slate-500">Carregando...</td></tr>
              ) : recentActivity.length === 0 ? (
                <tr><td colSpan={4} className="px-6 py-8 text-center text-slate-500">Nenhuma atividade encontrada neste período.</td></tr>
              ) : (
                recentActivity.map((contact) => (
                  <tr key={contact.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/20 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <ProfilePicture src={contact.profilePic} name={contact.name || contact.waId} className="w-8 h-8 rounded-full" />
                        <div>
                          <p className="font-medium text-slate-900 dark:text-white text-sm">{contact.name || 'Sem nome'}</p>
                          <p className="text-xs text-slate-500 font-mono">{contact.waId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-slate-600 dark:text-slate-300 truncate max-w-xs">
                        {contact.lastUserMessage || 'Mídia/Sistema'}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${contact.botStatus === 'ACTIVE'
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                          : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                        }`}>
                        {contact.botStatus === 'ACTIVE' ? 'Ativo' : 'Pausado'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right text-sm text-slate-500 dark:text-slate-400">
                      {new Date(contact.lastMessageAt).toLocaleDateString()} {new Date(contact.lastMessageAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};