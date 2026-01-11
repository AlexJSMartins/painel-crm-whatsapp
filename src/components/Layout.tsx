import React, { useState, useEffect, useRef } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext'; // 1. Importar Auth
import { 
  LayoutDashboard, 
  MessageSquare, 
  Users, 
  Package, 
  Filter, 
  Settings, 
  HelpCircle, 
  Menu, 
  X, 
  Moon, 
  Sun, 
  Bell,
  LogOut,
  User,
  ChevronDown,
  FolderLock
} from 'lucide-react';

/**
 * Componente NavLink (Menu Lateral)
 */
const NavLink = ({ 
  to, 
  icon: Icon, 
  label, 
  onClick 
}: { 
  to: string; 
  icon: React.ElementType; 
  label: string; 
  onClick?: () => void;
}) => {
  const location = useLocation();
  // Verifica se a rota atual começa com o link (para manter ativo em sub-rotas)
  const isActive = location.pathname === to || (to !== '/' && location.pathname.startsWith(to));

  return (
    <Link
      to={to}
      onClick={onClick}
      className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors group ${
        isActive
          ? 'bg-primary/10 text-primary dark:bg-primary/20'
          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5'
      }`}
    >
      <Icon size={20} className={isActive ? 'text-primary' : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200'} />
      <p className={`text-sm font-medium leading-normal ${
        isActive ? 'text-primary font-semibold' : ''
      }`}>
        {label}
      </p>
    </Link>
  );
};

export const Layout: React.FC = () => {
  const { user, logout } = useAuth(); // 2. Pegar usuário e função logout
  const navigate = useNavigate();
  
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false); // 3. Estado do Menu Perfil
  
  const profileMenuRef = useRef<HTMLDivElement>(null);

  // 1. Inicialização "Lazy": Lê do localStorage antes de definir o estado inicial
  const [isDarkMode, setIsDarkMode] = useState(() => {
    // Tenta pegar o tema salvo
    const savedTheme = localStorage.getItem('theme');
    
    // Se existir, usa ele. Se não, usa 'true' (Dark) como padrão
    if (savedTheme) {
      return savedTheme === 'dark';
    }
    return true; // Seu padrão original era true
  });

  // 2. useEffect para Sincronizar DOM e LocalStorage
  // Toda vez que isDarkMode mudar, esse código roda
  useEffect(() => {
    const root = document.documentElement;
    
    if (isDarkMode) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark'); // Salva "dark"
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light'); // Salva "light"
    }
  }, [isDarkMode]);

  // 3. Função de Toggle simplificada (o useEffect faz o trabalho pesado)
  const toggleDarkMode = () => {
    setIsDarkMode((prev) => !prev);
  };

  // Fecha o menu de perfil se clicar fora dele
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Pega a inicial do nome para o avatar se não tiver foto
  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  return (
    <div className={`relative flex w-full h-screen overflow-hidden ${isDarkMode ? 'dark' : ''}`}>
      
      {/* Overlay para mobile */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`
          absolute lg:static top-0 left-0 z-50
          h-full w-64 
          flex flex-col
          bg-white dark:bg-[#102222] 
          border-r border-slate-200 dark:border-white/10 
          transition-transform duration-300 ease-in-out
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0
        `}
      >
        {/* Logo e Título */}
        <div className="p-4 border-b border-transparent dark:border-white/5">
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-white font-bold shadow-lg shadow-primary/20">
              AB
            </div>
            <div className="flex flex-col">
              <h1 className="text-slate-800 dark:text-white text-base font-bold leading-none tracking-tight">
                ABDigital
              </h1>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium mt-1">Workspace</span>
            </div>
            
            {/* Botão Fechar (Mobile) */}
            <button 
              onClick={() => setIsSidebarOpen(false)}
              className="ml-auto lg:hidden text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
            >
              <X size={20} />
            </button>
          </div>
        </div>
        
        {/* Menu de Navegação */}
        <nav className="flex-1 flex flex-col gap-1 p-4 overflow-y-auto">
          <p className="px-3 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 mt-2">Principal</p>
          <NavLink to="/dashboard" icon={LayoutDashboard} label="Dashboard" onClick={() => setIsSidebarOpen(false)} />
          <NavLink to="/chat" icon={MessageSquare} label="Conversas" onClick={() => setIsSidebarOpen(false)} />
          <NavLink to="/contacts" icon={Users} label="Contatos" onClick={() => setIsSidebarOpen(false)} />
          
          <p className="px-3 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 mt-6">Gestão</p>
          <NavLink to="/products" icon={Package} label="Produtos" onClick={() => setIsSidebarOpen(false)} />
          <NavLink to="/funnels" icon={Filter} label="Funil de Vendas" onClick={() => setIsSidebarOpen(false)} />
          
          <p className="px-3 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 mt-6">Sistema</p>
          <NavLink to="/settings" icon={Settings} label="Configurações" onClick={() => setIsSidebarOpen(false)} />
        </nav>
        
        {/* Menu de Suporte (Rodapé) */}
        <div className="p-4 border-t border-slate-100 dark:border-white/5">
          <a
            href="https://wa.me/5517992060347?text=Ol%C3%A1%2C%20preciso%20de%20ajuda%20com%20o%20painel."
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setIsSidebarOpen(false)}
            className="flex items-center gap-3 px-3 py-2 rounded-lg transition-colors group text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
          >
            <HelpCircle 
              size={20} 
              className="text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200" 
            />
            <p className="text-sm font-medium leading-normal">
              Suporte e Ajuda
            </p>
          </a>
          <NavLink to="/privacy-policy" icon={FolderLock} label="Política de Privacidade" onClick={() => setIsSidebarOpen(false)} />
        </div>

       
          
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50 dark:bg-background-dark w-full transition-colors duration-300">
        {/* TopNavBar */}
        <header
          className="flex items-center justify-between whitespace-nowrap border-b border-slate-200 dark:border-white/10 px-4 lg:px-8 py-3 bg-white/80 dark:bg-[#102222]/80 backdrop-blur-md z-10 sticky top-0"
        >
          <div className="flex items-center gap-4 text-slate-800 dark:text-white">
            {/* Botão Menu (Mobile) */}
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 rounded-lg transition-colors"
            >
              <Menu size={20} />
            </button>

            {/* Breadcrumb / Título Dinâmico (Simplificado) */}
            <h2 className="hidden sm:block text-slate-700 dark:text-slate-200 text-sm font-medium">
              Bem-vindo, <span className="font-bold text-slate-900 dark:text-white">{user?.name?.split(' ')[0] || 'Usuário'}</span> 👋
            </h2>
          </div>

          <div className="flex flex-1 justify-end gap-3 items-center">
            
            {/* Botão Tema */}
            <button
              onClick={toggleDarkMode}
              className="flex items-center justify-center h-9 w-9 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20"
              title={isDarkMode ? "Modo Claro" : "Modo Escuro"}
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            {/* Botão Notificações */}
            <button
              className="flex items-center justify-center h-9 w-9 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 relative"
            >
              <Bell size={20} />
              <span className="absolute top-2 right-2 h-2 w-2 bg-red-500 rounded-full border-2 border-white dark:border-[#102222]"></span>
            </button>

            {/* Divisor */}
            <div className="h-6 w-px bg-slate-200 dark:bg-white/10 mx-1 hidden sm:block"></div>

            {/* 🚀 MENU DE PERFIL (DROPDOWN) */}
            <div className="relative" ref={profileMenuRef}>
              <button 
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                className="flex items-center gap-3 pl-1 pr-2 py-1 rounded-full hover:bg-slate-100 dark:hover:bg-white/5 transition-all group focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <div className="bg-primary/10 text-primary border border-primary/20 h-9 w-9 rounded-full flex items-center justify-center object-cover font-bold text-sm">
                   {userInitial}
                </div>
                <div className="hidden md:flex flex-col items-start">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200 group-hover:text-primary transition-colors">
                        {user?.name || 'Admin'}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">
                        {user?.tenantName || 'Minha Loja'}
                    </span>
                </div>
                <ChevronDown size={14} className={`text-slate-400 transition-transform duration-200 ${isProfileMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* O Dropdown */}
              {isProfileMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#1a2e2e] rounded-xl shadow-xl border border-slate-100 dark:border-white/10 py-2 animate-in fade-in zoom-in-95 duration-100 origin-top-right z-50">
                  <div className="px-4 py-3 border-b border-slate-100 dark:border-white/5 mb-1">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Logado como</p>
                    <p className="text-sm font-bold text-slate-800 dark:text-white truncate">{user?.email}</p>
                  </div>
                  
                  <Link to="/profile" className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors" onClick={() => setIsProfileMenuOpen(false)}>
                    <User size={16} /> Meu Perfil
                  </Link>
                  <Link to="/settings" className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors" onClick={() => setIsProfileMenuOpen(false)}>
                    <Settings size={16} /> Configurações
                  </Link>
                  
                  <div className="h-px bg-slate-100 dark:bg-white/5 my-1"></div>
                  
                  <button 
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors"
                  >
                    <LogOut size={16} /> Sair do Sistema
                  </button>
                </div>
              )}
            </div>

          </div>
        </header>

        {/* Área de Conteúdo (Scrollável) */}
        <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-600">
          <Outlet />
        </div>
      </main>
    </div>
  );
};