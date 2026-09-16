import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { BookOpen, ChevronRight, Menu, X, Search, FileText } from 'lucide-react';
import { tutorialsData } from '../tutorials';
import { TutorialMedia } from '../components/TutorialMedia';

export const HelpCenterPage: React.FC = () => {
  const { articleId } = useParams<{ articleId: string }>();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Lógica de Busca
  const filteredTutorials = useMemo(() => {
    if (!searchQuery.trim()) return tutorialsData;
    const lowerQuery = searchQuery.toLowerCase();
    return tutorialsData.filter((t) => t.title.toLowerCase().includes(lowerQuery));
  }, [searchQuery]);

  const categories = Array.from(new Set(filteredTutorials.map((t) => t.category)));
  const currentArticle = tutorialsData.find((t) => t.id === articleId);

  return (
    <div className="flex h-full w-full bg-page text-text-primary overflow-hidden">
      
      {/* Botão Mobile Menu */}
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
        <div className="p-6 border-b border-border bg-header/5">
          <h2 className="text-lg font-black tracking-tight flex items-center gap-3 text-text-primary mb-4">
            <div className="p-2 bg-orange-500/10 rounded-lg">
              <BookOpen className="w-5 h-5 text-orange-500" />
            </div>
            Central de Ajuda
          </h2>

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

        <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent">
          
          {/* ======================================================= */}
          {/* BOTÃO FIXO "INÍCIO" PARA ACESSAR A APRESENTAÇÃO DO VÍDEO */}
          {/* ======================================================= */}
          <div>
            <ul className="space-y-1 mb-2">
              <li>
                <Link
                  to="/help" // Manda para a raiz da ajuda, tirando o artigo da URL
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`group flex items-center justify-between w-full px-3 py-2 text-sm rounded-lg transition-all ${
                    !articleId
                      ? 'bg-saas-blue/10 text-saas-blue font-semibold border border-saas-blue/20'
                      : 'text-text-primary hover:bg-page border border-transparent hover:border-border'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <FileText className={`w-4 h-4 shrink-0 ${!articleId ? 'text-saas-blue' : 'text-text-secondary group-hover:text-saas-blue transition-colors'}`} />
                    <span className="truncate">Início (Apresentação)</span>
                  </div>
                  {!articleId && <ChevronRight className="w-4 h-4 shrink-0 ml-2" />}
                </Link>
              </li>
            </ul>
          </div>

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

      {/* ÁREA PRINCIPAL */}
      <main className="flex-1 h-full overflow-y-auto bg-page scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent">
        {currentArticle ? (
          /* RENDERIZA O ARTIGO SELECIONADO */
          <article className="max-w-4xl mx-auto px-6 py-10 sm:px-12 sm:py-16">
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
            
            <div className="prose prose-slate dark:prose-invert max-w-none prose-headings:text-text-primary prose-p:text-text-secondary prose-strong:text-text-primary prose-a:text-saas-blue">
              {currentArticle.content}
            </div>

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
          /* TELA DE BOAS-VINDAS + VÍDEO LOCAL (INÍCIO) */
          <div className="max-w-4xl mx-auto px-6 py-10 sm:px-12 sm:py-16">
            <div className="text-center mb-10">
              <h1 className="text-3xl sm:text-4xl font-extrabold text-text-primary tracking-tight mb-4">
                Como podemos te ajudar hoje?
              </h1>
              <p className="text-text-secondary text-lg max-w-2xl mx-auto">
                Assista ao nosso vídeo de apresentação para dar os primeiros passos ou escolha um dos tutoriais detalhados no menu lateral.
              </p>
            </div>

            {/* ======================================================= */}
            {/* VÍDEO LOCAL: Usando o novo tipo 'video' e apontando para a pasta public */}
            {/* ======================================================= */}
            <TutorialMedia 
              type="video" 
              src="/tutoriais/apresentaçao_chat.mp4"  // vídeo da pasta public/tutoriais
              alt="Apresentação Super Facilita Chat"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-12">
              <div className="p-6 bg-surface border border-border rounded-xl shadow-sm">
                <h3 className="font-bold text-text-primary mb-2 flex items-center gap-2">
                  <Search size={18} className="text-saas-blue" />
                  Pesquise sua dúvida
                </h3>
                <p className="text-sm text-text-secondary">
                  Use a barra de pesquisa no menu lateral para encontrar rapidamente respostas sobre templates, campanhas ou conexões.
                </p>
              </div>
              <div className="p-6 bg-surface border border-border rounded-xl shadow-sm">
                <h3 className="font-bold text-text-primary mb-2 flex items-center gap-2">
                  <FileText size={18} className="text-saas-blue" />
                  Siga o passo a passo
                </h3>
                <p className="text-sm text-text-secondary">
                  Preparamos tutoriais completos em formato de artigo com imagens e vídeos curtos para você não se perder em nenhuma etapa da configuração.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Overlay mobile */}
      {isMobileMenuOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-30 backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </div>
  );
};