// src/components/Layout.tsx
import React, { useState, useEffect, useRef } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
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
  FolderLock,
  Send
} from 'lucide-react';

/**
 * ESTILO PARA ESCONDER BARRA DE ROLAGEM
 * (Injetado via style tag para não precisar de arquivo CSS extra agora)
 */
const hideScrollbarStyle = `
  .no-scrollbar::-webkit-scrollbar {
      display: none;
  }
  .no-scrollbar {
      -ms-overflow-style: none;  /* IE and Edge */
      scrollbar-width: none;  /* Firefox */
  }
`;

/**
 * Componente NavLink Atualizado
 * Ajustado para ter boa visibilidade no fundo escuro/colorido da Sidebar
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
  // Verifica se está ativo (rota exata ou sub-rota)
  const isActive = location.pathname === to || (to !== '/' && location.pathname.startsWith(to));

  return (
    <Link
      to={to}
      onClick={onClick}
      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
        isActive
          ? 'bg-white/10 text-white font-semibold shadow-sm' 
          : 'text-gray-300 hover:bg-white/5 hover:text-white'
      }`}
    >
      <Icon 
        size={20} 
        className={isActive ? 'text-accent' : 'text-gray-400 group-hover:text-white'} 
      />
      <span className="text-sm">{label}</span>
    </Link>
  );
};

export const Layout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  // Lazy initialization do Tema
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      return savedTheme === 'dark';
    }
    return true; 
  });

  // Sincronizar DOM e LocalStorage
  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => {
    setIsDarkMode((prev) => !prev);
  };

  // Fechar menu de perfil ao clicar fora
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

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  return (
    <div className={`relative flex w-full h-screen overflow-hidden bg-page text-text-primary ${isDarkMode ? 'dark' : ''}`}>
      
      {/* Injeta o CSS para esconder a barra de rolagem */}
      <style>{hideScrollbarStyle}</style>

      {/* Overlay Mobile */}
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
          bg-header 
          border-r border-border 
          transition-transform duration-300 ease-in-out
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0
        `}
      >
        {/* Logo e Título */}
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-saas-blue to-blue-600 flex items-center justify-center text-white font-bold shadow-lg shadow-saas-blue/20">
              AB
            </div>
            <div className="flex flex-col">
              <h1 className="text-white text-base font-bold leading-none tracking-tight">
                ABDigital
              </h1>
              <span className="text-[10px] text-gray-400 font-medium mt-1">Workspace</span>
            </div>
            
            {/* Fechar Menu (Mobile) */}
            <button 
              onClick={() => setIsSidebarOpen(false)}
              className="ml-auto lg:hidden text-gray-400 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>
        </div>
        
        {/* Menu de Navegação */}
        {/* ADICIONADO: classe 'no-scrollbar' aqui */}
        <nav className="flex-1 flex flex-col gap-1 p-4 overflow-y-auto no-scrollbar">
          
          <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 mt-2">Principal</p>
          
          {/* AQUI ESTAVA O ERRO: Agora usamos o NavLink */}
          <NavLink to="/dashboard" icon={LayoutDashboard} label="Dashboard" onClick={() => setIsSidebarOpen(false)} />
          <NavLink to="/chat" icon={MessageSquare} label="Conversas" onClick={() => setIsSidebarOpen(false)} />
          <NavLink to="/contacts" icon={Users} label="Contatos" onClick={() => setIsSidebarOpen(false)} />
          <NavLink to="/bulk-message" icon={Send} label="Disparos em Massa" onClick={() => setIsSidebarOpen(false)} />
          
          <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 mt-6">Gestão</p>
          
          <NavLink to="/products" icon={Package} label="Produtos" onClick={() => setIsSidebarOpen(false)} />
          <NavLink to="/funnels" icon={Filter} label="Funil de Vendas" onClick={() => setIsSidebarOpen(false)} />
          <NavLink to="/templates" icon={MessageSquare} label="Modelos de Mensagem" onClick={() => setIsSidebarOpen(false)} />
          
          <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 mt-6">Sistema</p>
          
          <NavLink to="/settings" icon={Settings} label="Configurações" onClick={() => setIsSidebarOpen(false)} />

        </nav>
        
        {/* Menu Suporte (Rodapé) */}
        <div className="p-4 border-t border-white/10">
          <a
            href="https://wa.me/5517992060347"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setIsSidebarOpen(false)}
            className="flex items-center gap-3 px-3 py-2 rounded-lg transition-colors group text-gray-300 hover:bg-white/5 cursor-pointer"
          >
            <HelpCircle 
              size={20} 
              className="text-gray-400 group-hover:text-white" 
            />
            <p className="text-sm font-medium leading-normal">
              Suporte e Ajuda
            </p>
          </a>
          
          {/* Usando NavLink aqui também para consistência */}
          <NavLink to="/privacy-policy" icon={FolderLock} label="Privacidade" onClick={() => setIsSidebarOpen(false)} />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-page w-full transition-colors duration-300">
        {/* TopNavBar */}
        <header
          className="flex items-center justify-between whitespace-nowrap border-b border-border px-4 lg:px-8 py-3 bg-surface/80 backdrop-blur-md sticky top-0 z-[100]"
        >
          <div className="flex items-center gap-4 text-text-primary">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 text-text-secondary hover:bg-page rounded-lg transition-colors"
            >
              <Menu size={20} />
            </button>

            <h2 className="hidden sm:block text-text-secondary text-sm font-medium">
              Bem-vindo, <span className="font-bold text-text-primary">{user?.name?.split(' ')[0] || 'Usuário'}</span> 👋
            </h2>
          </div>

          <div className="flex flex-1 justify-end gap-3 items-center">
            
            <button
              onClick={toggleDarkMode}
              className="flex items-center justify-center h-9 w-9 rounded-full text-text-secondary hover:bg-page transition-colors focus:outline-none focus:ring-2 focus:ring-saas-blue/20"
              title={isDarkMode ? "Modo Claro" : "Modo Escuro"}
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <button
              className="flex items-center justify-center h-9 w-9 rounded-full text-text-secondary hover:bg-page transition-colors focus:outline-none focus:ring-2 focus:ring-saas-blue/20 relative"
            >
              <Bell size={20} />
              <span className="absolute top-2 right-2 h-2 w-2 bg-red-500 rounded-full border-2 border-surface"></span>
            </button>

            <div className="h-6 w-px bg-border mx-1 hidden sm:block"></div>

            {/* PROFILE MENU */}
            <div className="relative" ref={profileMenuRef}>
              <button 
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                className="flex items-center gap-3 pl-1 pr-2 py-1 rounded-full hover:bg-page transition-all group focus:outline-none focus:ring-2 focus:ring-saas-blue/20"
              >
                <div className="bg-saas-blue/10 text-saas-blue border border-saas-blue/20 h-9 w-9 rounded-full flex items-center justify-center object-cover font-bold text-sm">
                   {userInitial}
                </div>
                <div className="hidden md:flex flex-col items-start">
                    <span className="text-xs font-bold text-text-primary group-hover:text-saas-blue transition-colors">
                        {user?.name || 'Admin'}
                    </span>
                    <span className="text-[10px] text-text-secondary">
                        {user?.tenantName || 'Minha Loja'}
                    </span>
                </div>
                <ChevronDown size={14} className={`text-text-secondary transition-transform duration-200 ${isProfileMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown */}
              {isProfileMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-surface rounded-xl shadow-xl border border-border py-2 animate-in fade-in zoom-in-95 duration-100 origin-top-right z-50">
                  <div className="px-4 py-3 border-b border-border mb-1">
                    <p className="text-xs text-text-secondary">Logado como</p>
                    <p className="text-sm font-bold text-text-primary truncate">{user?.email}</p>
                  </div>
                  
                  <Link to="/profile" className="flex items-center gap-2 px-4 py-2 text-sm text-text-primary hover:bg-page transition-colors" onClick={() => setIsProfileMenuOpen(false)}>
                    <User size={16} className="text-text-secondary" /> Meu Perfil
                  </Link>
                  <Link to="/settings" className="flex items-center gap-2 px-4 py-2 text-sm text-text-primary hover:bg-page transition-colors" onClick={() => setIsProfileMenuOpen(false)}>
                    <Settings size={16} className="text-text-secondary" /> Configurações
                  </Link>
                  
                  <div className="h-px bg-border my-1"></div>
                  
                  <button 
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors"
                  >
                    <LogOut size={16} /> Sair do Sistema
                  </button>
                </div>
              )}
            </div>

          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent">
          <Outlet />
        </div>
      </main>
    </div>
  );
};