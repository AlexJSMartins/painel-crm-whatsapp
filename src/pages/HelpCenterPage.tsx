import React, { useState, useMemo } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { BookOpen, ChevronRight, Menu, X, Search, FileText } from 'lucide-react';
import { tutorialsData } from '../tutorials';

export const HelpCenterPage: React.FC = () => {
  const { articleId } = useParams<{ articleId: string }>();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // 1. Lógica de Busca: Filtra os tutoriais pelo título
  const filteredTutorials = useMemo(() => {
    if (!searchQuery.trim()) return tutorialsData;
    const lowerQuery = searchQuery.toLowerCase();
    return tutorialsData.filter((t) => t.title.toLowerCase().includes(lowerQuery));
  }, [searchQuery]);

  // 2. Extrai categorias apenas dos tutoriais que passaram no filtro
  const categories = Array.from(new Set(filteredTutorials.map((t) => t.category)));

  // 3. Encontra o artigo atual (mesmo que ele não esteja no filtro atual)
  const currentArticle = tutorialsData.find((t) => t.id === articleId);

  // Se a URL não tiver artigo, redireciona para o primeiro da lista geral
  if (!currentArticle && tutorialsData.length > 0) {
    return <Navigate to={`/help/${tutorialsData[0].id}`} replace />;
  }

  return (
    <div className="flex h-full w-full bg-page text-text-primary overflow-hidden">
      
      {/* Botão Mobile Menu (Aparece apenas em telas pequenas) */}
      <button 
        className="lg:hidden absolute top-4 left-4 z-50 p-2 bg-surface text-text-secondary border border-border shadow-sm rounded-lg"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      >
        {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* SIDEBAR DE NAVEGAÇÃO E BUSCA */}
      <aside 
        className={`${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} 
          lg:translate-x-0 absolute lg:relative z-40 w-80 h-full 
          bg-surface border-r border-border transition-transform duration-300 flex flex-col`}
      >
        {/* Header da Sidebar */}
        <div className="p-6 border-b border-border bg-header/5">
          <h2 className="text-lg font-black tracking-tight flex items-center gap-3 text-text-primary mb-4">
            <div className="p-2 bg-orange-500/10 rounded-lg">
              <BookOpen className="w-5 h-5 text-orange-500" />
            </div>
            Central de Ajuda
          </h2>

          {/* INPUT DE BUSCA */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-text-secondary" />
            </div>
            <input
              type="text"
              placeholder="Buscar tutoriais..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-page border border-border rounded-lg text-sm text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-orange-500/50 transition-all"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-text-secondary hover:text-text-primary"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Lista de Categorias e Tutoriais */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent">
          {categories.length > 0 ? (
            categories.map((category) => (
              <div key={category}>
                <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary mb-3 px-2">
                  {category}
                </h3>
                <ul className="space-y-1">
                  {filteredTutorials
                    .filter((t) => t.category === category)
                    .map((tutorial) => {
                      const isActive = tutorial.id === articleId;
                      return (
                        <li key={tutorial.id}>
                          <Link
                            to={`/help/${tutorial.id}`}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={`group flex items-center justify-between w-full px-3 py-2 text-sm rounded-lg transition-all ${
                              isActive
                                ? 'bg-saas-blue/10 text-saas-blue font-semibold border border-saas-blue/20'
                                : 'text-text-primary hover:bg-page border border-transparent hover:border-border'
                            }`}
                          >
                            <div className="flex items-center gap-2 truncate">
                              <FileText className={`w-4 h-4 shrink-0 ${isActive ? 'text-saas-blue' : 'text-text-secondary group-hover:text-saas-blue transition-colors'}`} />
                              <span className="truncate">{tutorial.title}</span>
                            </div>
                            {isActive && <ChevronRight className="w-4 h-4 shrink-0 ml-2" />}
                          </Link>
                        </li>
                      );
                    })}
                </ul>
              </div>
            ))
          ) : (
            <div className="text-center py-10 px-4">
              <p className="text-text-secondary text-sm">Nenhum tutorial encontrado para "{searchQuery}"</p>
            </div>
          )}
        </div>
      </aside>

      {/* ÁREA PRINCIPAL DE LEITURA */}
      <main className="flex-1 h-full overflow-y-auto bg-page scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent">
        {currentArticle ? (
          <article className="max-w-4xl mx-auto px-6 py-10 sm:px-12 sm:py-16">
            
            {/* Header do Artigo */}
            <div className="mb-10 pb-8 border-b border-border">
              <div className="flex items-center gap-2 text-sm font-medium text-saas-blue mb-4">
                <span className="px-2 py-1 bg-saas-blue/10 rounded-md">
                  {currentArticle.category}
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-text-primary tracking-tight">
                {currentArticle.title}
              </h1>
            </div>
            
            {/* O conteúdo JSX do tutorial é renderizado aqui */}
            {/* Usamos prose para estilizar o HTML gerado de forma elegante. Ajustado para o tema dark */}
            <div className="prose prose-slate dark:prose-invert max-w-none prose-headings:text-text-primary prose-p:text-text-secondary prose-strong:text-text-primary prose-a:text-saas-blue">
              {currentArticle.content}
            </div>

            {/* Footer do Artigo (Contato Suporte) */}
            <div className="mt-20 pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4 text-sm bg-surface p-6 rounded-2xl border">
              <div>
                <h4 className="font-bold text-text-primary text-base">Ainda precisa de ajuda?</h4>
                <p className="text-text-secondary mt-1">Nossa equipe está pronta para te auxiliar.</p>
              </div>
              <a 
                href={`https://wa.me/${import.meta.env.VITE_WHATSAPP_NUMBER || ""}`} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-md shadow-orange-500/20"
              >
                Falar com Suporte
              </a>
            </div>
          </article>
        ) : (
          <div className="flex items-center justify-center h-full text-text-secondary">
            Selecione um artigo no menu lateral.
          </div>
        )}
      </main>

      {/* Overlay mobile para fechar a sidebar clicando fora */}
      {isMobileMenuOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-30 backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </div>
  );
};