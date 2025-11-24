import React, { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';

/**
 * Componente NavLink atualizado
 */
const NavLink = ({ 
  to, 
  icon, 
  label, 
  onClick 
}: { 
  to: string; 
  icon: string; 
  label: string; 
  onClick?: () => void;
}) => {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link
      to={to}
      onClick={onClick}
      className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
        isActive
          ? 'bg-primary/20 text-primary'
          : 'text-slate-600 dark:text-slate-300 hover:bg-white/10 dark:hover:bg-white/5'
      }`}
    >
      <span className="material-symbols-outlined text-2xl">
        {icon}
      </span>
      <p className={`text-sm font-medium leading-normal ${
        isActive ? 'text-primary' : ''
      }`}>
        {label}
      </p>
    </Link>
  );
};

export const Layout: React.FC = () => {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark', !isDarkMode);
  };

  return (
    <div className={`relative flex w-full h-screen overflow-hidden ${isDarkMode ? 'dark' : ''}`}>
      
      {/* Overlay para mobile */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR CORRIGIDA 
        - h-full: Ocupa toda a altura do container pai (que é h-screen).
        - bg-white dark:bg-[#102222]: Garante a cor de fundo em toda a extensão.
        - z-50: Garante que fique acima de tudo no mobile.
      */}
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
        <div className="p-4">
          <div className="flex items-center gap-3 px-3 py-2">
            <div
              className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10"
              style={{
                backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuATUtn8gJV-7a_f742lBnO4stVLnUZDPhj9GIU94nLW-j2rhn3Cj1Vzo55cricHfAowKjvH41UpJBw665ROPgOm44U_XPuZqf22AcCOulPwD-0tRQ_6rG-6vVWfUhu_tbta9l8V3SbOJvwxqcl6ZCce7Y8zsuo41cKczX_0ZD-y9NrCTbF4Z0kss2qhRPJvhlGnI2c5vtKhnjB3xJpLInlY2Q066NHGAnky3m3OdFl2DD4ejw8yawJ2wy7QDZG4QLS6yeckaqVMbObR')",
              }}
            ></div>
            <div className="flex flex-col">
              <h1 className="text-slate-800 dark:text-white text-base font-medium leading-normal">
                ChatSaaS
              </h1>
              <p className="text-slate-500 dark:text-primary/70 text-sm font-normal leading-normal">
                Workspace
              </p>
            </div>
            
            {/* Botão Fechar (Mobile) */}
            <button 
              onClick={() => setIsSidebarOpen(false)}
              className="ml-auto lg:hidden text-slate-500 dark:text-white"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
        </div>
        
        {/* Menu de Navegação (com flex-1 para empurrar o rodapé) */}
        <nav className="flex-1 flex flex-col gap-2 px-4 overflow-y-auto">
          <NavLink to="/" icon="dashboard" label="Dashboard" onClick={() => setIsSidebarOpen(false)} />
          <NavLink to="/conversas" icon="chat" label="Conversas" onClick={() => setIsSidebarOpen(false)} />
          <NavLink to="/contatos" icon="contacts" label="Contatos" onClick={() => setIsSidebarOpen(false)} />
          <NavLink to="/configuracoes" icon="settings" label="Configurações" onClick={() => setIsSidebarOpen(false)} />
        </nav>
        
        {/* Menu de Suporte (Rodapé) */}
        <div className="p-4 mt-auto">
          <Link
            className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/10 dark:hover:bg-white/5 transition-colors"
            to="/suporte"
            onClick={() => setIsSidebarOpen(false)}
          >
            <span className="material-symbols-outlined text-slate-500 dark:text-slate-300 text-2xl">
              help_outline
            </span>
            <p className="text-slate-600 dark:text-slate-300 text-sm font-medium leading-normal">
              Support
            </p>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-background-light dark:bg-background-dark w-full">
        {/* TopNavBar */}
        <header
          className="flex items-center justify-between whitespace-nowrap border-b border-slate-200 dark:border-white/10 px-4 lg:px-10 py-3 bg-white/80 dark:bg-background-dark/80 backdrop-blur-sm z-10"
        >
          <div className="flex items-center gap-4 text-slate-800 dark:text-white">
            {/* Botão Menu (Mobile) */}
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-1 text-slate-700 dark:text-white"
            >
              <span className="material-symbols-outlined text-2xl">menu</span>
            </button>

            <h2 className="text-slate-800 dark:text-white text-lg font-bold leading-tight tracking-[-0.015em]">
              Dashboard
            </h2>
          </div>

          <div className="flex flex-1 justify-end gap-2 lg:gap-4 items-center">
            <button
              onClick={toggleDarkMode}
              className="flex cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 w-10 bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-white hover:bg-slate-300 dark:hover:bg-white/20 transition-colors"
            >
              <span className="material-symbols-outlined text-lg">
                {isDarkMode ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
            <button
              className="flex cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 w-10 bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-white hover:bg-slate-300 dark:hover:bg-white/20 transition-colors"
            >
              <span className="material-symbols-outlined text-lg">
                notifications
              </span>
            </button>
            <div
              className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10 hidden sm:block"
              style={{
                backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuCAfVON5N3M6XgOqXikg89Jbum_lRS_tdBhMY1ZUJWC5-omtjERsSPp7vMtKjP7bgVzIR3LFfHs6lNLehoujhSDirXId0U3f04sbvLuhNCY7PS6v8gCTji3oFzYUSOp4OHbI-oMpPSnH_dIPw07Hk-Qx_U2w-5StLcJbD6tzdtHw6w1cbONnp8ZIxf1U0ZANbW2bS9uvzfVOhxdjQvHTD_O7fSmrBbHF0rEtCzCzOYxOoeMX0RtVqluuRpBGpD6Oj1DvGbGi55jDaPk')",
              }}
            ></div>
          </div>
        </header>

        {/* Área de Conteúdo (Scrollável) */}
        <div className="flex-1 overflow-y-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};