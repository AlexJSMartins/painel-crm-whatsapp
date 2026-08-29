import React, { useEffect, useState } from 'react';
import { ShieldCheck, ExternalLink, AlertCircle } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../auth/AuthContext'; // Importe o hook de autenticação para podermos deslogar

interface AgreementGuardProps {
  children: React.ReactNode;
}

export const AgreementGuard: React.FC<AgreementGuardProps> = ({ children }) => {
  const { logout } = useAuth(); // Traz a função de logout do seu contexto
  const [isLoading, setIsLoading] = useState(true);
  const [needsAcceptance, setNeedsAcceptance] = useState(false);
  
  // Checkboxes state
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [acceptedRefundPolicy, setAcceptedRefundPolicy] = useState(false); // Novo state
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  const CURRENT_VERSION = 'v1.0 - 13/02/2026';

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const response = await api.get('/agreements/status');
        
        if (!response.data.hasAcceptedLatest) {
          setNeedsAcceptance(true);
        }
      } catch (error) {
        console.error('Erro ao checar status dos termos', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkStatus();
  }, []);

  const handleAccept = async () => {
    setIsSubmitting(true);
    try {
      await api.post('/agreements/accept', {
        documentType: 'TERMS_AND_PRIVACY',
        documentVersion: CURRENT_VERSION
      });

      setNeedsAcceptance(false); 
    } catch (error) {
      console.error('Erro ao aceitar termos', error);
      alert('Ocorreu um erro ao salvar seu aceite. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Função para lidar com a recusa
  const handleDecline = () => {
    logout(); // Remove os tokens do localStorage e limpa o estado
    
    // Redireciona o lead direto para o artigo oficial da Kiwify sobre reembolso
    window.location.href = 'https://ajuda.kiwify.com.br/pt-br/article/como-faco-para-pedir-o-reembolso-de-um-produto-que-comprei-1kfom3h/';
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="animate-pulse text-slate-500">Verificando permissões de acesso...</div>
      </div>
    );
  }

  if (needsAcceptance) {
    return (
      <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-gradient-to-tr from-orange-400 to-blue-900 backdrop-blur-sm p-4">
        {/* 1. Mudança no container do modal: adicionado flex, flex-col e max-h-[95vh] */}
        <div className="w-full max-w-2xl bg-white dark:bg-slate-800 rounded-2xl shadow-2xl flex flex-col max-h-[95vh] animate-in fade-in zoom-in duration-300">
          
          {/* 2. Cabeçalho Fixo (adicionado shrink-0 e arredondamento do topo) */}
          <div className="bg-gradient-to-tr from-blue-900 to-orange-400 px-6 py-6 sm:py-8 text-center shrink-0 rounded-t-2xl">
            <div className="mx-auto w-12 h-12 sm:w-16 sm:h-16 bg-blue-900 rounded-full flex items-center justify-center mb-4">
              <ShieldCheck className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">
              Atualização Legal Importante
            </h2>
            <p className="text-blue-100 text-sm sm:text-base">
              Para continuarmos oferecendo um serviço seguro e de alta performance, atualizamos nossos documentos legais.
            </p>
          </div>

          {/* 3. Corpo com Scroll (adicionado overflow-y-auto) */}
          <div className="p-6 sm:p-8 overflow-y-auto">
            
            <div className="flex items-start gap-3 p-4 bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-200 rounded-lg mb-6">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm">
                O uso da plataforma está bloqueado até que os novos termos sejam lidos e aceitos. O aceite é obrigatório para conformidade com a LGPD e as políticas da Meta (WhatsApp).
              </p>
            </div>

            <div className="space-y-5 mb-8">
              {/* Checkbox 1: Termos de Uso */}
              <label className="flex items-start gap-3 cursor-pointer group">
                <input 
                  type="checkbox" 
                  className="mt-1 w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 shrink-0"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                />
                <div className="text-slate-700 dark:text-slate-300 text-sm sm:text-base">
                  <span className="font-medium">Eu li e concordo com os Termos de Uso.</span>
                  <a 
                    href="/terms-of-use" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs sm:text-sm text-blue-600 hover:text-blue-700 mt-1"
                  >
                    Ler Termos de Uso <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </label>

              {/* Checkbox 2: Política de Privacidade */}
              <label className="flex items-start gap-3 cursor-pointer group">
                <input 
                  type="checkbox" 
                  className="mt-1 w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 shrink-0"
                  checked={acceptedPrivacy}
                  onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                />
                <div className="text-slate-700 dark:text-slate-300 text-sm sm:text-base">
                  <span className="font-medium">Eu li e concordo com a Política de Privacidade.</span>
                  <a 
                    href="/privacy-policy" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs sm:text-sm text-blue-600 hover:text-blue-700 mt-1"
                  >
                    Ler Política de Privacidade <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </label>

              {/* Checkbox 3: Política de Reembolso e Cancelamento Kiwify */}
              <label className="flex items-start gap-3 cursor-pointer group">
                <input 
                  type="checkbox" 
                  className="mt-1 w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 shrink-0"
                  checked={acceptedRefundPolicy}
                  onChange={(e) => setAcceptedRefundPolicy(e.target.checked)}
                />
                <div className="text-slate-700 dark:text-slate-300 text-sm sm:text-base">
                  <span className="font-medium">
                    Estou ciente de que o cancelamento da assinatura e solicitações de reembolso (garantia de 7 dias) são processados exclusivamente através do painel da Kiwify.
                  </span>
                   <a 
                    href="https://ajuda.kiwify.com.br/pt-br/article/como-cancelar-a-assinatura-do-produto-que-comprei-19d0my1/" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 mt-1"
                  >
                    Como cancelar minha assinatura <ExternalLink className="w-3 h-3" /><span className="ml-1 text-xs text-red-600">(Importante para evitar cobranças indesejadas)</span>
                  </a>
                  <a 
                    href="https://ajuda.kiwify.com.br/pt-br/article/como-faco-para-pedir-o-reembolso-de-um-produto-que-comprei-1kfom3h/" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 mt-1"
                  >
                    Como pedir reembolso <ExternalLink className="w-3 h-3" />
                  </a>

                  <a 
                    href="https://ajuda.kiwify.com.br/pt-br/article/em-quanto-tempo-o-reembolso-volta-para-a-conta-1owcu8v/" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 mt-1"
                  >
                    Em quanto tempo o reembolso volta para a conta? <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </label>
            </div>

            <div className="flex flex-col gap-3">
              <button
                onClick={handleAccept}
                disabled={!acceptedTerms || !acceptedPrivacy || !acceptedRefundPolicy || isSubmitting}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:text-slate-500 text-white font-bold py-3 sm:py-4 px-6 rounded-xl transition-colors flex justify-center items-center gap-2"
              >
                {isSubmitting ? 'Salvando...' : 'Aceitar e Acessar Plataforma'}
              </button>
              
              <button
                onClick={handleDecline}
                className="w-full text-slate-500 hover:text-red-600 hover:bg-red-100 font-medium py-3 sm:py-3 px-6 rounded-xl transition-colors text-xs sm:text-sm"
              >
                Não concordo. Quero cancelar minha conta.
              </button>
            </div>

          </div>
        </div>
      </div>
    );
  }
  return <>{children}</>;
};