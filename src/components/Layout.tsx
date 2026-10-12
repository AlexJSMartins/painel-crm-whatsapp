// src/components/Layout.tsx
import React, { useState, useEffect, useRef } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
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
  LogOut,
  User,
  ChevronDown,
  //FolderLock,
  Send,
  //Workflow,
} from "lucide-react";

/**
 * ESTILO PARA ESCONDER BARRA DE ROLAGEM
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

const NavLink = ({
  to,
  icon: Icon,
  label,
  onClick,
}: {
  to: string;
  icon: React.ElementType;
  label: string;
  onClick?: () => void;
}) => {
  const location = useLocation();
  const isActive =
    location.pathname === to ||
    (to !== "/" && location.pathname.startsWith(to));

  return (
    <Link
      to={to}
      onClick={onClick}
      className={`nav-item group ${isActive ? "nav-item-active" : ""}`}
    >
      <Icon
        size={20}
        className={
          isActive ? "text-menu-active" : "text-gray-400 group-hover:text-white"
        }
      />
      <span className="text-sm">{label}</span>
    </Link>
  );
};

export const Layout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Controle da barra lateral no Mobile
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  // Controle da barra lateral no Desktop
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(true);

  // Controle do menu de perfil
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  // Referência para o menu de perfil
  const profileMenuRef = useRef<HTMLDivElement>(null);
  // Controle do tema (claro/escuro)
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme) {
      return savedTheme === "dark";
    }
    return true;
  });

  // Efeito para aplicar o tema ao carregar o componente
  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => {
    setIsDarkMode((prev) => !prev);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : "U";

  return (
    <div
      className={`relative flex w-full h-screen overflow-hidden bg-page text-text-primary ${isDarkMode ? "dark" : ""}`}
    >
      <style>{hideScrollbarStyle}</style>

      {/* Overlay Mobile*/}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

     {/* SIDEBAR*/}
      <aside
        className={`
          fixed lg:static top-0 left-0 z-50
          h-full flex flex-col
          bg-header border-border 
          transition-all duration-300 ease-in-out
          whitespace-nowrap overflow-hidden
          ${isSidebarOpen ? "translate-x-0 w-64 border-r" : "-translate-x-full w-64 border-r"}
          ${isDesktopSidebarOpen ? "lg:translate-x-0 lg:w-64 lg:border-r" : "lg:-translate-x-full lg:w-0 lg:border-none lg:opacity-0 lg:p-0"}
          lg:z-auto
        `}
      >
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center gap-3 px-2 py-2">
            {/* CONTAINER DO LOGO SVG */}
            <div className="w-14 h-14 flex items-center justify-center">
              <img
                src="/logo.svg"
                alt="Logo Super Facilita"
                className="w-full h-full object-contain"
              />
            </div>

            {/* NOME DA MARCA */}
            <div className="flex flex-col">
              <h1 className="text-white text-sm font-black leading-none tracking-tight uppercase">
                Super <span className="text-orange-500">Facilita</span>
              </h1>
            </div>

            {/* BOTÃO FECHAR (MOBILE) */}
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="ml-auto lg:hidden text-gray-400 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <nav className="flex-1 flex flex-col gap-1 p-4 overflow-y-auto no-scrollbar">
          <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 mt-2">
            Principal
          </p>
          <NavLink
            to="/dashboard"
            icon={LayoutDashboard}
            label="Dashboard"
            onClick={() => setIsSidebarOpen(false)}
          />
          <NavLink
            to="/chat"
            icon={MessageSquare}
            label="Conversas"
            onClick={() => setIsSidebarOpen(false)}
          />
          <NavLink
            to="/contacts"
            icon={Users}
            label="Contatos"
            onClick={() => setIsSidebarOpen(false)}
          />
          <NavLink
            to="/bulk-message"
            icon={Send}
            label="Disparos em Massa"
            onClick={() => setIsSidebarOpen(false)}
          />

          <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 mt-6">
            Gestão
          </p>
          <NavLink
            to="/products"
            icon={Package}
            label="Produtos"
            onClick={() => setIsSidebarOpen(false)}
          />
          <NavLink
            to="/funnels"
            icon={Filter}
            label="Funil de Vendas"
            onClick={() => setIsSidebarOpen(false)}
          />
          {/* <NavLink
            to="/visual-builder"
            icon={Workflow}
            label="Construtor Visual"
            onClick={() => setIsSidebarOpen(false)}
          /> */}
          <NavLink
            to="/templates"
            icon={MessageSquare}
            label="Modelos de Mensagem"
            onClick={() => setIsSidebarOpen(false)}
          />

          <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 mt-6">
            Sistema
          </p>
          <NavLink
            to="/settings"
            icon={Settings}
            label="Configurações"
            onClick={() => setIsSidebarOpen(false)}
          />

          {/* <NavLink
            to="/privacy-policy"
            icon={FolderLock}
            label="Privacidade"
            onClick={() => setIsSidebarOpen(false)}
          /> */}

          <NavLink
            to="/help"
            icon={HelpCircle}
            label="Tutoriais e Suporte"
            onClick={() => setIsSidebarOpen(false)}
          />
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-page w-full transition-colors duration-300 relative">
        {/* TopNavBar */}
        <header className="flex items-center justify-between whitespace-nowrap border-b border-border px-4 lg:px-8 py-1 bg-surface/80 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-4 text-text-primary">
            
            <button
              onClick={() => {
                if (window.innerWidth < 1024) {
                  // No mobile, abre a gaveta por cima
                  setIsSidebarOpen(true);
                } else {
                  // No desktop, encolhe/expande a barra lateral
                  setIsDesktopSidebarOpen(!isDesktopSidebarOpen);
                }
              }}
              className="p-2 -ml-2 text-text-secondary hover:bg-page rounded-lg transition-colors"
            >
              <Menu size={20} />
            </button>

            <h2 className="hidden sm:block text-text-secondary text-sm font-medium">
              Bem-vindo,{" "}
              <span className="font-bold text-text-primary">
                {user?.name?.split(" ")[0] || "Usuário"}
              </span>{" "}
              👋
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
                    {user?.name || "Admin"}
                  </span>
                  <span className="text-[10px] text-text-secondary">
                    {user?.tenantName || "Minha Loja"}
                  </span>
                </div>
                <ChevronDown
                  size={14}
                  className={`text-text-secondary transition-transform duration-200 ${isProfileMenuOpen ? "rotate-180" : ""}`}
                />
              </button>

              {isProfileMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-surface rounded-xl shadow-xl border border-border py-2 animate-in fade-in zoom-in-95 duration-100 origin-top-right z-[9999]">
                  <div className="px-4 py-3 border-b border-border mb-1">
                    <p className="text-xs text-text-secondary">Logado como</p>
                    <p className="text-sm font-bold text-text-primary truncate">
                      {user?.email}
                    </p>
                  </div>

                  <Link
                    to="/profile"
                    className="flex items-center gap-2 px-4 py-2 text-sm text-text-primary hover:bg-page transition-colors"
                    onClick={() => setIsProfileMenuOpen(false)}
                  >
                    <User size={16} className="text-text-secondary" /> Meu
                    Perfil
                  </Link>
                  <Link
                    to="/settings"
                    className="flex items-center gap-2 px-4 py-2 text-sm text-text-primary hover:bg-page transition-colors"
                    onClick={() => setIsProfileMenuOpen(false)}
                  >
                    <Settings size={16} className="text-text-secondary" />{" "}
                    Configurações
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

        <div className="flex-1 overflow-y-auto py-0 scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent relative">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
