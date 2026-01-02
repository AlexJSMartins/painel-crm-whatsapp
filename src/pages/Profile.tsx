import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext'; // Ajuste o caminho conforme sua estrutura
import { 
  Server, 
  Lock, 
  //Bell,
  //BellOff, 
  LogOut, 
  ChevronRight,
  Package,
  
} from 'lucide-react';

// --- COMPONENTES AUXILIARES (UI) ---

// 1. Título da Seção
const SectionTitle = ({ title }: { title: string }) => (
  <div className="px-2 mb-2">
    <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
      {title}
    </h3>
  </div>
);

// 2. Item de Menu (Link/Botão)
const MenuItem = ({ 
  icon: Icon, 
  color, 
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
      className="group flex items-center justify-between p-4 mb-3 bg-white dark:bg-[#1a2e2e] border border-slate-100 dark:border-white/5 rounded-xl cursor-pointer hover:border-primary/30 transition-all shadow-sm hover:shadow-md"
    >
      <div className="flex items-center gap-4">
        <div className={`p-2 rounded-lg bg-opacity-10 dark:bg-opacity-20`} style={{ backgroundColor: `${color}20` }}>
          <Icon size={20} style={{ color: color }} />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-bold text-slate-800 dark:text-slate-100 group-hover:text-primary transition-colors">
            {title}
          </span>
          {subtitle && (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {subtitle}
            </span>
          )}
        </div>
      </div>
      <ChevronRight size={18} className="text-slate-300 dark:text-slate-600 group-hover:text-primary" />
    </div>
  );
};

/* 
// 3. Item com Switch (Toggle)
const SwitchItem = ({ 
  icon: Icon, 
  color, 
  title, 
  subtitle, 
  value, 
  onChange 
}: { 
  icon: React.ElementType; 
  color: string; 
  title: string; 
  subtitle?: string; 
  value: boolean; 
  onChange: (newValue: boolean) => void; 
}) => {
  return (
    <div className="flex items-center justify-between p-4 mb-3 bg-white dark:bg-[#1a2e2e] border border-slate-100 dark:border-white/5 rounded-xl shadow-sm">
      <div className="flex items-center gap-4">
        <div className={`p-2 rounded-lg`} style={{ backgroundColor: `${color}20` }}>
          <Icon size={20} style={{ color: color }} />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
            {title}
          </span>
          {subtitle && (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {subtitle}
            </span>
          )}
        </div>
      </div>
      
      //{ Custom Switch Toggle }
      <label className="relative inline-flex items-center cursor-pointer">
        <input 
          type="checkbox" 
          className="sr-only peer" 
          checked={value}
          onChange={(e) => onChange(e.target.checked)}
        />
        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary/20 dark:peer-focus:ring-primary/30 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary"></div>
      </label>
    </div>
  );
}; */

// --- TELA PRINCIPAL (RENOMEADA) ---

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth(); // Contexto de Autenticação

  // Estados
  //const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  //const [isLoadingPrefs, setIsLoadingPrefs] = useState(true);

  /* // 1. Carregar Preferência Salva (useEffect = initState)
  useEffect(() => {
    const loadPreference = () => {
      const savedPref = localStorage.getItem('notifications_enabled');
      // Padrão é true se não tiver nada salvo
      if (savedPref !== null) {
        setNotificationsEnabled(JSON.parse(savedPref));
      } else {
        setNotificationsEnabled(true);
      }
      setIsLoadingPrefs(false);
    };

    loadPreference();
  }, []); */

  /* // 2. Lógica de Ligar/Desligar
  const toggleNotifications = async (value: boolean) => {
    setNotificationsEnabled(value);

    // A. Salvar no navegador (localStorage substitui SharedPreferences)
    localStorage.setItem('notifications_enabled', JSON.stringify(value));

    // B. Ação Real (Simulação da lógica do Firebase Web)
    try {
      if (value) {
        console.log("🔔 LIGAR Notificações");
        // No React Web, aqui você chamaria:
        // const permission = await Notification.requestPermission();
        // if (permission === 'granted') { const token = await getToken(messaging, ...); }
      } else {
        console.log("🔕 DESLIGAR Notificações");
        // Lógica de descadastro ou atualização de flag no banco de dados
      }
    } catch (e) {
      console.error("Erro ao alterar status de notificação:", e);
    }
  }; */

  // Dados do Usuário
  const userName = user?.name || "Visitante";
  const userEmail = user?.email || "email@nao.encontrado";
  const userInitial = userName.charAt(0).toUpperCase();

  /* if (isLoadingPrefs) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  } */

  return (
    <div className="p-6 max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Título da Página (igual ao AppBar) */}
      <div className="mb-8 text-center sm:text-left">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
          Menu e Configurações
        </h1>
      </div>

      {/* --- HEADER DE PERFIL --- */}
      <div className="p-6 mb-8 bg-white dark:bg-[#1a2e2e] rounded-2xl shadow-sm dark:shadow-none border border-slate-100 dark:border-white/5 flex items-center gap-5">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-2xl font-bold text-primary">
          {userInitial}
        </div>
        <div className="flex flex-col overflow-hidden">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white truncate">
            {userName}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 truncate">
            {userEmail}
          </p>
        </div>
      </div>

      {/* --- GESTÃO --- */}
      <SectionTitle title="GESTÃO" />
      
      <MenuItem
        icon={Server} // Icone Server do lucide-react
        color="#9333ea" // Roxo (Colors.purple)
        title="Conexões & IA"
        subtitle="Gerenciar WhatsApp e Gemini"
        onClick={() => navigate('/settings')} // Redireciona para rota equivalente ao TenantScreen
      />

      
       <MenuItem
        icon={Package}
        color="#3b82f6"
        title="Produtos & Funis"
        subtitle="Configurar funis de venda"
        onClick={() => navigate('/funnels')}
      /> 
      

      <div className="h-4"></div>

      {/* --- CONTA --- */}
      <SectionTitle title="CONTA" />

      <MenuItem
        icon={Lock}
        color="#64748b" // Cinza (Colors.grey)
        title="Alterar Senha"
        onClick={() => navigate('/change-password')} // Rota para ChangePasswordScreen
      />

      {/* <SwitchItem
        icon={notificationsEnabled ? Bell : BellOff}
        color={notificationsEnabled ? "#f97316" : "#64748b"} // Laranja ou Cinza
        title="Notificações"
        subtitle={notificationsEnabled ? "Recebendo alertas" : "Silenciado"}
        value={notificationsEnabled}
        onChange={toggleNotifications}
      /> */}

      <div className="h-6"></div>

      {/* --- SAIR --- */}
      <button
        onClick={() => {
          logout();
          navigate('/login');
        }}
        className="w-full flex items-center justify-center gap-2 p-4 bg-red-400 hover:bg-red-500 text-white font-bold rounded-xl transition-colors shadow-sm hover:shadow-md active:scale-[0.99]"
      >
        <LogOut size={20} />
        SAIR DO SISTEMA
      </button>

      {/* Versão */}
      <div className="mt-6 text-center">
        <p className="text-xs text-slate-400 dark:text-slate-600">
          Versão 1.0.0
        </p>
      </div>
    </div>
  );
};