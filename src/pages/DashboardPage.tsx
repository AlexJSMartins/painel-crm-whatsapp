// src/pages/DashboardPage.tsx

import React, { useEffect, useState } from "react";
import { MessageSquare, Users, Clock, AlertCircle, Filter } from "lucide-react";
import { ProfilePicture } from "../components/ProfilePicture";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const API_URL = import.meta.env.VITE_BACKEND_API_URL || "http://localhost:3000";

/* =====================
   TYPES
===================== */
interface DashboardContact {
  id: string;
  name: string | null;
  waId: string;
  lastMessageAt: string | null;
  lastUserMessage: string | null;
  tags: string[];
  botStatus: "ACTIVE" | "PAUSED";
  profilePic?: string | null;
}

interface DashboardStats {
  totalConversations: number;
  newContactsPeriod: number;
  unassignedChats: number;
  avgResponseTime: string;
}

interface VolumeData {
  date: string;
  conversas: number;
  [key: string]: string | number;
}

interface StatusData {
  name: string;
  value: number;
  color: string;
  [key: string]: string | number;
}

type ColorKey = "blue" | "purple" | "amber" | "emerald";

/* =====================
   HELPERS
===================== */
const parseISODate = (value?: string | null): Date | null => {
  if (!value) return null;
  const normalized = value.includes("T") ? value : value.replace(" ", "T");
  const date = new Date(normalized);
  return isNaN(date.getTime()) ? null : date;
};

const getDaysArray = (start: Date, end: Date): string[] => {
  const days: string[] = [];
  const current = new Date(start);
  current.setHours(0, 0, 0, 0);

  while (current <= end) {
    days.push(current.toISOString().split("T")[0]);
    current.setDate(current.getDate() + 1);
  }
  return days;
};

/* =====================
   MAIN COMPONENT
===================== */
export const DashboardPage: React.FC = () => {
  const [allContacts, setAllContacts] = useState<DashboardContact[]>([]);
  const [recentActivity, setRecentActivity] = useState<DashboardContact[]>([]);
  const [volumeData, setVolumeData] = useState<VolumeData[]>([]);
  const [statusData, setStatusData] = useState<StatusData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [stats, setStats] = useState<DashboardStats>({
    totalConversations: 0,
    newContactsPeriod: 0,
    unassignedChats: 0,
    avgResponseTime: "0m 0s",
  });

  const [dateRange, setDateRange] = useState(() => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 30);
    return {
      start: start.toISOString().split("T")[0],
      end: end.toISOString().split("T")[0],
    };
  });

  const setQuickRange = (days: number) => {
    const end = new Date();
    const start = new Date();
    if (days > 0) start.setDate(end.getDate() - days);

    setDateRange({
      start: start.toISOString().split("T")[0],
      end: end.toISOString().split("T")[0],
    });
  };

  /* =====================
     FETCH DATA (API)
  ===================== */
  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem("crm_token");
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const res = await fetch(`${API_URL}/bot-actions/contacts`, {
          headers: { 
            Authorization: `Bearer ${token}`,
            'ngrok-skip-browser-warning': 'true' // <--- IMPORTANTE PARA NGROK
          },
        });

        if (res.status === 401) {
          localStorage.removeItem("crm_token");
          window.location.href = "/login";
          return;
        }
        if (!res.ok) {
          const text = await res.text();
          console.error("Resposta inválida:", text);
          throw new Error("Erro na API");
        }

        const data: DashboardContact[] = await res.json();
        setAllContacts(data);
      } catch (err) {
        console.error("Dashboard error:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  /* =====================
     DATA PROCESSING
  ===================== */
  useEffect(() => {
    const start = new Date(`${dateRange.start}T00:00:00`);
    const end = new Date(`${dateRange.end}T23:59:59`);

    const filtered = allContacts.filter((c) => {
      const d = parseISODate(c.lastMessageAt);
      return d && d >= start && d <= end;
    });

    setStats({
      totalConversations: filtered.length,
      newContactsPeriod: filtered.length,
      unassignedChats: filtered.filter((c) => !c.tags || c.tags.length === 0).length,
      avgResponseTime: "2m 15s", 
    });

    const days = getDaysArray(start, end);
    const map = new Map<string, number>();
    days.forEach((d) => map.set(d, 0));

    filtered.forEach((c) => {
      const d = parseISODate(c.lastMessageAt);
      if (!d) return;
      const key = d.toISOString().split("T")[0];
      if (map.has(key)) {
        map.set(key, (map.get(key) ?? 0) + 1);
      }
    });

    setVolumeData(
      Array.from(map.entries()).map(([date, conversas]) => ({
        date: new Date(date).toLocaleDateString("pt-BR", {
          day: "2-digit",
          month: "2-digit",
        }),
        conversas,
      }))
    );

    setStatusData([
      {
        name: "Bot Ativo",
        value: filtered.filter((c) => c.botStatus === "ACTIVE").length,
        color: "#10B981", 
      },
      {
        name: "Pausado",
        value: filtered.filter((c) => c.botStatus === "PAUSED").length,
        color: "#F59E0B", 
      },
    ]);

    setRecentActivity(
      [...filtered]
        .sort(
          (a, b) =>
            (parseISODate(b.lastMessageAt)?.getTime() ?? 0) -
            (parseISODate(a.lastMessageAt)?.getTime() ?? 0)
        )
        .slice(0, 5)
    );
  }, [allContacts, dateRange]);

 /* =====================
      RENDERING
 ===================== */
  return (
    <div className="p-6 lg:p-10 h-full overflow-y-auto bg-page text-text-primary transition-colors duration-200">
      {/* Header & Filters */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6 mb-8">
        <div className="flex min-w-72 flex-col">
          <h1 className="text-3xl font-black text-text-primary tracking-tight">
            Dashboard
          </h1>
          <p className="text-text-secondary text-base mt-1">
            Visão geral da performance.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 bg-surface p-2 rounded-xl shadow-sm border border-border">
          <div className="flex gap-1 p-1 bg-page rounded-lg">
            {[0, 7, 30].map((days) => (
              <button
                key={days}
                onClick={() => setQuickRange(days)}
                className="px-3 py-1.5 rounded-md text-sm font-medium transition-all hover:bg-surface text-text-secondary hover:text-text-primary focus:bg-surface shadow-none focus:shadow-sm"
              >
                {days === 0 ? "Hoje" : `${days} Dias`}
              </button>
            ))}
          </div>
          <div className="w-px bg-border hidden sm:block"></div>
          <div className="flex items-center gap-2">
            {["start", "end"].map((type) => (
              <div key={type} className="relative">
                <input
                  type="date"
                  value={type === "start" ? dateRange.start : dateRange.end}
                  onChange={(e) =>
                    setDateRange((prev) => ({
                      ...prev,
                      [type]: e.target.value,
                    }))
                  }
                  className="pl-8 pr-2 py-1.5 bg-input border border-border rounded-lg text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent transition-colors"
                />
                <Filter
                  className="absolute left-2 top-1/2 -translate-y-1/2 text-text-secondary"
                  size={14}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <StatsCard
          icon={<MessageSquare size={24} />}
          color="blue"
          title="Conversas"
          value={stats.totalConversations}
          loading={isLoading}
        />
        <StatsCard
          icon={<Users size={24} />}
          color="purple"
          title="Novos (Período)"
          value={stats.newContactsPeriod}
          loading={isLoading}
        />
        <StatsCard
          icon={<AlertCircle size={24} />}
          color="amber"
          title="Sem Tags"
          value={stats.unassignedChats}
          loading={isLoading}
        />
        <StatsCard
          icon={<Clock size={24} />}
          color="emerald"
          title="Tempo Médio"
          value={stats.avgResponseTime}
          loading={isLoading}
        />
      </div>

      {/* CHARTS AREA */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* CHART 1: Conversation Volume */}
        <div className="lg:col-span-2 p-6 bg-surface border border-border rounded-2xl shadow-sm">
          <h3 className="text-lg font-bold text-text-primary mb-6">
            Volume de Conversas
          </h3>

          <div className="w-full min-w-0 relative" style={{ height: 300 }}>
            {/* Proteção contra dados vazios ou carregando */}
            {!isLoading && volumeData.length > 0 ? (
              <ResponsiveContainer width="99%" height="100%" minWidth={0}>
                <AreaChart
                  data={volumeData}
                  margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                      {/* Usando cores hardcoded para o gráfico pois SVG não lê Tailwind classes facilmente, 
                          mas mantendo azul que combina com ambos os temas */}
                      <stop offset="5%" stopColor="#1E88E5" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#1E88E5" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  {/* Usando variável CSS para a grade ficar escura no dark mode */}
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--input-border)" />
                  <XAxis
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#8696A0", fontSize: 12 }} // text-secondary approximate
                    dy={10}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#8696A0", fontSize: 12 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--bg-surface)",
                      borderColor: "var(--input-border)",
                      color: "var(--text-primary)",
                      borderRadius: "8px",
                      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                    }}
                    cursor={{ stroke: "var(--saas-primary)", strokeWidth: 1 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="conversas"
                    stroke="var(--saas-primary)"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorVolume)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full flex items-center justify-center border border-dashed border-border rounded-xl">
                <p className="text-text-secondary text-sm">
                  {isLoading ? 'Carregando dados...' : 'Nenhum dado neste período'}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* CHART 2: Lead Status */}
        <div className="p-6 bg-surface border border-border rounded-2xl shadow-sm">
          <h3 className="text-lg font-bold text-text-primary mb-6">
            Status dos Leads
          </h3>

          <div className="w-full min-w-0 relative" style={{ height: 300 }}>
            {!isLoading && stats.totalConversations > 0 ? (
              <ResponsiveContainer width="99%" height="100%" minWidth={0}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                    ))}
                  </Pie>
                  <Tooltip
                     contentStyle={{
                      backgroundColor: "var(--bg-surface)",
                      borderColor: "var(--input-border)",
                      borderRadius: "8px" 
                    }}
                    formatter={(value: any) => [value, "Contatos"]}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    iconType="circle"
                    formatter={(value) => (
                      <span className="text-text-secondary ml-1">
                        {value}
                      </span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full flex items-center justify-center border border-dashed border-border rounded-xl">
                <p className="text-text-secondary text-sm">
                   {isLoading ? 'Carregando...' : 'Sem dados para exibir'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="mt-6 bg-surface border border-border rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-border">
          <h3 className="text-lg font-bold text-text-primary">
            Atividade Recente
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-page">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold text-text-secondary uppercase">
                  Contato
                </th>
                <th className="px-6 py-4 text-xs font-semibold text-text-secondary uppercase">
                  Última Mensagem
                </th>
                <th className="px-6 py-4 text-xs font-semibold text-text-secondary uppercase">
                  Status
                </th>
                <th className="px-6 py-4 text-xs font-semibold text-text-secondary uppercase text-right">
                  Horário
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-text-secondary">
                    Carregando...
                  </td>
                </tr>
              ) : recentActivity.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-text-secondary">
                    Nenhuma atividade recente.
                  </td>
                </tr>
              ) : (
                recentActivity.map((contact) => (
                  <tr
                    key={contact.id}
                    className="hover:bg-page transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <ProfilePicture
                          src={contact.profilePic}
                          name={contact.name || contact.waId}
                          className="w-8 h-8 rounded-full"
                        />
                        <div>
                          <p className="font-medium text-text-primary text-sm">
                            {contact.name || "Sem nome"}
                          </p>
                          <p className="text-xs text-text-secondary font-mono">
                            {contact.waId}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-text-secondary truncate max-w-xs">
                        {contact.lastUserMessage || "Mídia/Sistema"}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                          contact.botStatus === "ACTIVE"
                            ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                            : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                        }`}
                      >
                        {contact.botStatus === "ACTIVE" ? "Ativo" : "Pausado"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right text-sm text-text-secondary">
                      {(() => {
                        const d = parseISODate(contact.lastMessageAt);
                        if (!d) return "-";
                        return `${d.toLocaleDateString()} ${d.toLocaleTimeString(
                          [],
                          { hour: "2-digit", minute: "2-digit" }
                        )}`;
                      })()}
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

/* =====================
   HELPER COMPONENT (CARD)
===================== */
const StatsCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  value: number | string;
  color: ColorKey;
  loading: boolean;
}> = ({ icon, title, value, color, loading }) => {
  // As cores dos cards eu mantive hardcoded mas com suporte a dark mode via Tailwind padrão
  // pois são cores semânticas de "Status" (Azul, Roxo, etc) e não do tema da UI.
  const colorClasses: Record<string, string> = {
    blue: "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400",
    purple:
      "bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400",
    amber:
      "bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400",
    emerald:
      "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400",
  };

  return (
    <div className="bg-surface p-6 rounded-2xl border border-border shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className={`p-2 rounded-lg ${colorClasses[color]}`}>{icon}</div>
      </div>
      <p className="text-text-secondary text-sm font-medium mb-1">
        {title}
      </p>
      <h3 className="text-3xl font-bold text-text-primary">
        {loading ? "..." : value}
      </h3>
    </div>
  );
};