// src/pages/ProfilePage.tsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext'; 
import { 
  Server, 
  Lock, 
  LogOut, 
  ChevronRight,
  Package,
} from 'lucide-react';

// --- COMPONENTES AUXILIARES (UI) ---

// 1. Título da Seção
const SectionTitle = ({ title }: { title: string }) => (
  <div className="px-2 mb-3 mt-2">
    <h3 className="text-xs font-bold text-text-secondary uppercase tracking-wider opacity-80">
      {title}
    </h3>
  </div>
);

// 2. Item de Menu (Link/Botão)
const MenuItem = ({ 
  icon: Icon, 
  color, // Cor do ícone (hex ou classe tailwind se refatorar, mantendo hex por compatibilidade visual)
  title, 
  subtitle, 
  onClick 
}: { 
  icon: React.ElementType; 
  color: string; 
  title: string; 
  subtitle?: string; 
  onClick: () => void; 
}) => {
  return (
    <div 
      onClick={onClick}
      className="group flex items-center justify-between p-4 mb-3 bg-surface border border-border rounded-2xl cursor-pointer hover:border-saas-blue/30 hover:shadow-md transition-all active:scale-[0.99]"
    >
      <div className="flex items-center gap-4">
        {/* Container do ícone com opacidade dinâmica baseada na cor passada */}
        <div 
            className="p-2.5 rounded-xl transition-transform group-hover:scale-110" 
            style={{ backgroundColor: `${color}15` }} // 15% de opacidade
        >
          <Icon size={22} style={{ color: color }} />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-bold text-text-primary group-hover:text-saas-blue transition-colors">
            {title}
          </span>
          {subtitle && (
            <span className="text-xs text-text-secondary">
              {subtitle}
            </span>
          )}
        </div>
      </div>
      <ChevronRight size={18} className="text-text-secondary group-hover:text-saas-blue transition-colors" />
    </div>
  );
};

// --- TELA PRINCIPAL ---

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth(); 

  // Dados do Usuário
  const userName = user?.name || "Visitante";
  const userEmail = user?.email || "email@nao.encontrado";
  const userInitial = userName.charAt(0).toUpperCase();

  return (
    <div className="p-6 lg:p-10 h-full overflow-y-auto bg-page text-text-primary transition-colors duration-200">
      
      <div className="max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
        
        {/* Título */}
        <div className="mb-8 text-center sm:text-left">
            <h1 className="text-3xl font-black text-text-primary tracking-tight">
            Meu Perfil
            </h1>
            <p className="text-text-secondary mt-1">Gerencie sua conta e preferências.</p>
        </div>

        {/* --- CARD DO USUÁRIO --- */}
        <div className="p-6 mb-8 bg-surface rounded-2xl shadow-sm border border-border flex items-center gap-5 relative overflow-hidden">
            {/* Background Decorativo */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-saas-blue/5 rounded-full blur-3xl -mr-10 -mt-10"></div>

            <div className="w-16 h-16 rounded-full bg-saas-blue/10 flex items-center justify-center text-2xl font-bold text-saas-blue border border-saas-blue/20 shrink-0 z-10">
            {userInitial}
            </div>
            <div className="flex flex-col overflow-hidden z-10">
            <h2 className="text-lg font-bold text-text-primary truncate">
                {userName}
            </h2>
            <p className="text-sm text-text-secondary truncate font-medium">
                {userEmail}
            </p>
            <span className="text-[10px] bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2 py-0.5 rounded-full w-fit mt-1 border border-green-200 dark:border-green-800/50">
                Conta Ativa
            </span>
            </div>
        </div>

        {/* --- GESTÃO --- */}
        <SectionTitle title="Gestão do Negócio" />
        
        <MenuItem
            icon={Server} 
            color="#9333ea" // Roxo
            title="Conexões & IA"
            subtitle="WhatsApp, API Keys e Configurações do Robô"
            onClick={() => navigate('/settings')} 
        />

        <MenuItem
            icon={Package}
            color="#2563eb" // Azul (Saas Blue aproximado)
            title="Produtos & Funis"
            subtitle="Catálogo de vendas e fluxos de automação"
            onClick={() => navigate('/funnels')}
        />

        <div className="h-4"></div>

        {/* --- CONTA --- */}
        <SectionTitle title="Segurança da Conta" />

        <MenuItem
            icon={Lock}
            color="#64748b" // Slate-500
            title="Alterar Senha"
            subtitle="Atualize suas credenciais de acesso"
            onClick={() => navigate('/change-password')} 
        />

        <div className="h-8"></div>

        {/* --- SAIR --- */}
        <button
            onClick={() => {
            logout();
            navigate('/login');
            }}
            className="w-full flex items-center justify-center gap-2 p-4 bg-red-50 hover:bg-red-100 dark:bg-red-900/10 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 font-bold rounded-2xl transition-all shadow-sm active:scale-[0.98] border border-red-100 dark:border-red-900/30"
        >
            <LogOut size={20} />
            Sair do Sistema
        </button>

        {/* Versão */}
        <div className="mt-8 text-center">
            <p className="text-xs text-text-secondary opacity-60">
            Super Facilita Chat Workspace v1.0.0
            </p>
        </div>

      </div>
    </div>
  );
};