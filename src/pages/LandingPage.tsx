import { useEffect, useRef, useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bot,
  CheckCircle2,
  Zap,
  BarChart3,
  ShieldCheck,
  ArrowRight,
  Menu,
  X,
  Mic,
  Smartphone,
  Megaphone,
  Code,
  Bell,
  Wifi,
  Battery,
  Lock
} from 'lucide-react';

import api from '../services/api';


export const LandingPage = () => {

  // Hook do React Router para navegação programática
  const navigate = useNavigate();

  // Estados para os Dropdowns (Iniciam como 'anual')
  const [ciclo, setCiclo] = useState('anual');


  // ====================================================
  // 1. ESTADOS DINÂMICOS VINDOS DO BANCO DE DADOS
  // ====================================================
  const [precoMensal, setPrecoMensal] = useState(109.90);
  const [precoAnual, setPrecoAnual] = useState(958.00);
  
  // Guardamos os IDs reais do Prisma para mandar pro Checkout
  const [idMensal, setIdMensal] = useState('pro_mensal');
  const [idAnual, setIdAnual] = useState('pro_anual');

  useEffect(() => {
    // Busca os planos na API Pública do backend
    api.get('/saas-plans/public')
      .then(res => {
         const planos = res.data;
         
         // Filtra os planos pela duração (30 dias = Mensal / 365 dias = Anual)
         const mensal = planos.find((p: any) => p.durationDays === 30);
         const anual = planos.find((p: any) => p.durationDays === 365);

         if (mensal) {
           setPrecoMensal(Number(mensal.price));
           setIdMensal(mensal.id); // Pega o ID gerado pelo banco
         }
         if (anual) {
           setPrecoAnual(Number(anual.price));
           setIdAnual(anual.id); // Pega o ID gerado pelo banco
         }
      })
      .catch(err => console.error("Erro ao buscar planos do banco:", err));
  }, []);

  // ====================================================
  // 2. CÁLCULO DINÂMICO DE PARCELAS (TABELA PRICE 2.92%)
  // ====================================================
  const parcelaAnual = useMemo(() => {
    const taxa = 0.0292;
    const n = 12; // 12 parcelas
    // Aplica a fórmula de juros compostos em cima do valor vindo do banco
    return precoAnual * (taxa * Math.pow(1 + taxa, n)) / (Math.pow(1 + taxa, n) - 1);
  }, [precoAnual]);

  // Função utilitária para formatar em Reais (R$)
  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);


  // 1. Variáveis de ambiente para os links de checkout (Mensal e Anual para cada plano)
  const links = {
    inicial: {
      mensal: import.meta.env.VITE_KIWIFY_INICIAL_MENSAL || "#",
      anual: import.meta.env.VITE_KIWIFY_INICIAL_ANUAL || "#"
    },
    premium: {
      mensal: import.meta.env.VITE_KIWIFY_PREMIUM_MENSAL || "#",
      anual: import.meta.env.VITE_KIWIFY_PREMIUM_ANUAL || "#"
    },
    // Aqui usamos crases (`) para misturar a variável com a URL
    automacao: `https://wa.me/${import.meta.env.VITE_WHATSAPP_NUMBER || "5517992060347"}?text=Olá! Gostaria de saber mais sobre o plano de Automação Completa.`
  };


  // 2. Variável de ambiente para o link do app (Mobile First)
  const playStoreLink = import.meta.env.VITE_PLAYSTORE_LINK || "#";

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // 1. Criar a referência para o rodapé e o estado de visibilidade do botão
  const footerRef = useRef<HTMLElement>(null);
  const [showFloatButton, setShowFloatButton] = useState(true);

  // 2. Adicionar o observador (Isso detecta quando o footer aparece)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Se o footer entrou na tela, esconde o botão
        setShowFloatButton(!entry.isIntersecting);
      },
      {
        root: null,
        rootMargin: '0px', // Sem margem
        threshold: 0,      // Dispara assim que qualquer pixel do footer aparecer
      }
    );

    if (footerRef.current) {
      observer.observe(footerRef.current);
    }

    return () => {
      if (footerRef.current) {
        observer.unobserve(footerRef.current);
      }
    };
  }, []);

  return (

    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-orange-500 selection:text-white">

      {/* --- HEADER (Estilo Glassmorphism Dark) --- */}
      <header className="fixed w-full top-0 z-50 bg-slate-900/90 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              {/* Aumentamos o contêiner pai para w-12 ou w-14 */}
              <div className="w-12 h-12 flex items-center justify-center">
                <img
                  src="/logo.svg"
                  alt="Logo Super Facilita"
                  /* w-full garante que a imagem use todo o espaço do pai expanded */
                  className="w-full h-full object-contain transform scale-125"
                />
              </div>
              <span className="font-bold text-xl tracking-tight text-white">
                Super Facilita Chat
              </span>
            </div>

            {/* Desktop Menu */}
            <nav className="hidden md:flex items-center gap-8">
              <a href="#app" className="text-orange-400 hover:text-orange-300 transition-colors font-bold text-sm flex items-center gap-1"><Smartphone size={16} /> Nosso App</a>
              <a href="#funcionalidades" className="text-slate-300 hover:text-white transition-colors font-medium text-sm">Recursos</a>
              <a href="#precos" className="text-slate-300 hover:text-white transition-colors font-medium text-sm">Planos</a>
              <a href="#faq" className="text-slate-300 hover:text-white transition-colors font-medium text-sm">FAQ</a>
              <Link to="/login" className="text-white font-semibold hover:text-violet-300 transition-colors">Entrar</Link>

              <a href="#precos" className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-6 py-2.5 rounded-full font-bold transition-all shadow-lg shadow-orange-500/20 hover:shadow-orange-500/40 transform hover:-translate-y-0.5"
              >
                Começar Agora
              </a>
            </nav>

            <button className="md:hidden text-white" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <div className="md:hidden bg-slate-900 border-t border-slate-800 p-4 absolute w-full shadow-xl">
            <div className="flex flex-col space-y-4">
              <a href="#app" className="text-orange-400 font-bold" onClick={() => setIsMenuOpen(false)}>Conheça o App</a>
              <a href="#funcionalidades" className="text-slate-300 font-medium" onClick={() => setIsMenuOpen(false)}>Recursos</a>
              <a href="#precos" className="text-slate-300 font-medium" onClick={() => setIsMenuOpen(false)}>Planos</a>
              <Link to="/login" className="text-white font-semibold">Entrar</Link>
              <a href="#precos" className="bg-orange-500 text-white text-center py-3 rounded-lg font-bold" onClick={() => setIsMenuOpen(false)}>Começar Agora</a>
            </div>
          </div>
        )}
      </header>

      {/* --- HERO SECTION --- */}
      <section className="pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden relative bg-slate-900">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full overflow-hidden">
          <div className="absolute top-[-10%] left-[20%] w-96 h-96 bg-violet-600/30 rounded-full blur-[100px]"></div>
          <div className="absolute bottom-[10%] right-[20%] w-96 h-96 bg-orange-500/10 rounded-full blur-[100px]"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-slate-800/50 border border-slate-700 text-green-400 px-4 py-1.5 rounded-full text-sm font-semibold mb-8 animate-fade-in-up backdrop-blur-sm">
            <ShieldCheck className="w-4 h-4 fill-green-500/20 text-green-400" />
            <span className="tracking-wide uppercase text-xs md:text-sm">API Oficial Meta • Sem Risco de Bloqueio</span>
          </div>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold text-white tracking-tight mb-8 leading-tight">
            Venda no WhatsApp com <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-pink-500 to-violet-500">IA que Ouve Áudios</span>
          </h1>

          <p className="text-lg md:text-xl text-slate-300 mb-12 max-w-3xl mx-auto leading-relaxed font-light">
            Automatize seu atendimento com a mesma tecnologia do Google Gemini.
            Dispare campanhas em massa, responda clientes 24h por dia e <strong className="text-white font-semibold">nunca mais perca uma venda</strong>.
          </p>

          <div className="flex flex-col sm:flex-row gap-5 justify-center items-center">
            <a
              href="#precos"
              className="w-full sm:w-auto px-8 py-4 bg-orange-500 hover:bg-orange-600 text-white rounded-full font-bold text-lg shadow-xl shadow-orange-500/25 transition-all hover:scale-105 flex items-center justify-center gap-2 ring-4 ring-orange-500/10"
            >
              Começar Agora
              <ArrowRight className="w-5 h-5" />
            </a>
          </div>

          <div className="mt-16 flex flex-wrap items-center justify-center gap-8 md:gap-12 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
            <div className="flex items-center gap-2 text-white"><span className="font-bold text-xl tracking-tighter">Meta Business</span></div>
            <div className="flex items-center gap-2 text-white"><span className="font-bold text-xl">Google Gemini</span></div>
            <div className="flex items-center gap-2 text-white"><span className="font-bold text-xl">Cloud API</span></div>
          </div>
        </div>
      </section>

      {/* --- PROBLEMA VS SOLUÇÃO --- */}
      <section className="py-24 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6 leading-tight">
                Seu cliente manda áudio e <span className="text-violet-600">seu bot antigo trava?</span>
              </h2>
              <p className="text-orange-500 font-medium mb-8 text-lg">
                Ferramentas amadoras usam "gambiarra" (QR Code) que desconecta toda hora, ignora áudios e bloqueia seu número.
              </p>

              <div className="space-y-6">
                <div className="flex gap-5 p-5 bg-red-50 rounded-2xl border border-red-100 opacity-70">
                  <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-red-600 shrink-0">
                    <X className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-red-900 text-lg">Bots Tradicionais</h3>
                    <p className="text-red-800/80 text-sm mt-1">
                      Caem o tempo todo, não entendem áudio, bloqueiam seu chip e precisam do PC ligado.
                    </p>
                  </div>
                </div>

                <div className="flex gap-5 p-6 bg-white rounded-2xl border-2 border-violet-100 shadow-xl shadow-violet-200/50 relative overflow-hidden">
                  <div className="absolute top-0 right-0 bg-violet-600 text-white text-[10px] font-bold px-3 py-1 rounded-bl-lg">IA DE VERDADE</div>
                  <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-full flex items-center justify-center text-white shrink-0">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-lg">Super Facilita Chat</h3>
                    <p className="text-slate-600 text-sm mt-2 leading-relaxed">
                      Nossa IA <strong>ouve e transcreve áudios</strong> em segundos. Roda 100% na nuvem, usa API Oficial e escala suas vendas.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Chat Simulation */}
            <div className="relative mx-auto mt-12 md:mt-0 transform scale-90 md:scale-100">
              <div className="absolute inset-0 bg-gradient-to-tr from-violet-600 to-orange-400 rounded-3xl blur-2xl opacity-20 transform rotate-6"></div>
              <div className="relative bg-slate-900 rounded-[2.5rem] shadow-2xl border-[8px] border-slate-800 p-2 max-w-xs mx-auto overflow-hidden">
                <div className="bg-[#0b141a] rounded-[2rem] h-[480px] overflow-hidden flex flex-col relative">
                  <div className="bg-[#202c33] p-4 flex items-center gap-3 shadow-md z-10">
                    <div className="w-8 h-8 bg-gradient-to-r from-violet-500 to-indigo-500 rounded-full flex items-center justify-center text-white font-bold text-xs">SF</div>
                    <div><p className="font-bold text-white text-sm">Suporte Inteligente</p><p className="text-[10px] text-green-400">Online</p></div>
                  </div>
                  <div className="flex-1 p-4 space-y-4 overflow-hidden bg-[url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png')] opacity-90">
                    <div className="flex justify-end">
                      <div className="bg-[#005c4b] p-3 rounded-l-xl rounded-br-xl max-w-[85%] flex items-center gap-3 shadow-sm min-w-[140px]">
                        <div className="text-green-200"><Mic size={16} /></div>
                        <div className="flex flex-col w-full"><div className="h-1 bg-green-500/50 w-full rounded flex items-center"><div className="w-2/3 h-1 bg-white rounded"></div></div><span className="text-[9px] text-green-100 mt-1 text-right">0:12</span></div>
                      </div>
                    </div>
                    <div className="flex justify-start">
                      <div className="bg-[#202c33] text-white p-3 rounded-r-xl rounded-bl-xl max-w-[90%] shadow-sm text-sm leading-relaxed border-l-4 border-violet-500">
                        <p className="text-[10px] text-violet-300 font-bold mb-1 flex items-center gap-1"><Bot size={10} /> IA Transcreveu:</p>
                        <p className="italic text-slate-400 text-xs mb-2">"Gostaria de saber se o sistema faz disparos em massa..."</p>
                        <p>Olá! Fazemos sim! 🚀</p>
                        <p className="mt-1">Com o <strong>Super Facilita</strong>, você envia promoções para milhares de clientes.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- NOVA SEÇÃO: DESTAQUE DO APP (Mobile First) --- */}
      <section id="app" className="py-24 bg-[#0f172a] relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-violet-600/20 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-orange-500/10 rounded-full blur-[120px] translate-y-1/2 -translate-x-1/2"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col-reverse lg:flex-row items-center gap-16 lg:gap-24">

            {/* Mockup do App (Esquerda) */}
            <div className="relative w-full max-w-[280px] lg:max-w-[300px] mx-auto group shrink-0">
              {/* Glow effect atrás do celular */}
              <div className="absolute inset-0 bg-gradient-to-b from-violet-600 to-indigo-600 rounded-[3rem] blur-xl opacity-40 group-hover:opacity-60 transition-opacity duration-700"></div>

              {/* Moldura do Celular */}
              <div className="relative bg-slate-950 rounded-[3rem] border-[8px] border-slate-800 shadow-2xl overflow-hidden aspect-[9/19]">
                {/* Status Bar Fake */}
                <div className="absolute top-0 w-full h-8 bg-black z-20 flex justify-between px-6 items-center">
                  <span className="text-white text-[10px] font-bold">9:41</span>
                  <div className="flex gap-1.5">
                    <Wifi size={10} className="text-white" />
                    <Battery size={10} className="text-white" />
                  </div>
                </div>
                {/* Dynamic Island / Notch */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-6 bg-black rounded-b-xl z-20"></div>

                {/* Tela do App */}
                <div className="w-full h-full bg-slate-900 pt-10 flex flex-col relative">
                  {/* App Header */}
                  <div className="px-5 pb-4 flex justify-between items-center">
                    <div>
                      <h3 className="text-white font-bold text-lg">Dashboard</h3>
                      <p className="text-slate-400 text-xs">Olá, João</p>
                    </div>
                    <div className="w-8 h-8 bg-slate-800 rounded-full flex items-center justify-center relative">
                      <Bell size={16} className="text-white" />
                      <div className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-slate-900"></div>
                    </div>
                  </div>

                  {/* Cards de Métricas */}
                  <div className="px-5 grid grid-cols-2 gap-3 mb-6">
                    <div className="bg-violet-600 p-4 rounded-2xl text-white shadow-lg shadow-violet-900/20">
                      <p className="text-xs opacity-80 mb-1">Leads Hoje</p>
                      <p className="text-2xl font-bold">+124</p>
                    </div>
                    <div className="bg-slate-800 p-4 rounded-2xl text-white border border-slate-700">
                      <p className="text-xs opacity-60 mb-1">Tempo médio de Respostas (IA)</p>
                      <p className="text-2xl font-bold text-green-400">12s</p>
                    </div>
                  </div>

                  {/* Lista de Conversas Recentes */}
                  <div className="bg-white rounded-t-[2rem] flex-1 p-6 relative">
                    <h4 className="font-bold text-slate-900 mb-4 text-sm">Conversas Recentes</h4>

                    <div className="space-y-4">
                      {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="flex items-center gap-3 border-b border-slate-100 pb-3 last:border-0">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold text-white ${i === 1 ? 'bg-green-500' : 'bg-slate-300'}`}>
                            {i === 1 ? <CheckCircle2 size={16} /> : 'CL'}
                          </div>
                          <div className="flex-1">
                            <div className="flex justify-between">
                              <p className="font-bold text-slate-800 text-sm">Cliente {i}</p>
                              <span className="text-[10px] text-slate-400">10:3{i}</span>
                            </div>
                            <p className="text-xs text-slate-500 truncate w-40">
                              {i === 1 ? 'Pix enviado! Obrigado.' : 'Gostaria de saber mais sobre...'}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Notificação Flutuante (Animação) */}
                    <div className="absolute bottom-6 left-4 right-4 bg-slate-900 p-3 rounded-xl shadow-2xl border border-slate-700 flex items-center gap-3 animate-bounce-slow">
                      <div className="bg-green-500 p-1.5 rounded-full"><Smartphone size={16} className="text-white" /></div>
                      <div>
                        <p className="text-white text-xs font-bold">Nova venda realizada!</p>
                        <p className="text-slate-400 text-[10px]">O bot fechou um pedido.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Texto de Vendas (Direita) */}
            <div className="text-left">
              <div className="inline-flex items-center gap-2 bg-orange-500/10 border border-orange-500/20 text-orange-400 px-4 py-1.5 rounded-full text-sm font-bold mb-6">
                <Smartphone size={16} />
                <span>LIBERDADE GEOGRÁFICA</span>
              </div>

              <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-6 leading-tight">
                Controle seu negócio <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-400">Na palma da mão.</span>
              </h2>

              <p className="text-slate-400 text-lg mb-8 leading-relaxed">
                Não fique preso ao computador. Com nosso <strong>App Nativo para Android</strong>, você monitora os atendimentos da IA, assume conversas e faz disparos de onde estiver.
              </p>

              <ul className="space-y-4 mb-10">
                {[
                  'Notificações de vendas em tempo real',
                  'Intervenha na conversa com um clique',
                  'Veja o histórico de mensagens e áudios',
                  'Painel financeiro simplificado'
                ].map((item, idx) => (
                  <li key={idx} className="flex items-center gap-3 text-slate-200">
                    <div className="w-6 h-6 rounded-full bg-violet-600/20 flex items-center justify-center text-violet-400">
                      <CheckCircle2 size={14} />
                    </div>
                    {item}
                  </li>
                ))}
              </ul>

              <div className="flex flex-col sm:flex-row gap-4">
                <a
                  href={playStoreLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-3 bg-orange-500 hover:bg-violet-400 text-violet-900 px-6 py-3.5 rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_30px_rgba(255,255,255,0.2)] cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current">
                    <path d="M3.609 1.814L13.792 12 3.61 22.186c-.185.184-.453.238-.687.133C2.69 22.215 2.5 21.977 2.5 21.72V2.28c0-.258.19-.495.423-.599.233-.105.501-.051.686.133zM15.161 13.37l4.364 4.363-8.87 5.068a.498.498 0 0 1-.652-.143.502.502 0 0 1 .15-.693l5.008-8.595zm4.846-1.92l1.986 1.986a.498.498 0 0 1 0 .707l-1.986 1.987a.5.5 0 0 1-.82-.473V11.923a.5.5 0 0 1 .82-.473zM15.16 10.63L10.153 2.035a.502.502 0 0 1 .15-.693.498.498 0 0 1 .652.143l8.871 5.068-4.665 4.077z"></path>
                  </svg>
                  <div className="text-left leading-tight">
                    <span className="block text-[12px] font-bold uppercase text-slate-700">Disponível na</span>
                    <span className="block text-sm">Play Store</span>
                  </div>
                </a>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* --- FUNCIONALIDADES --- */}
      <section id="funcionalidades" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Tudo o que você precisa <span className="text-violet-600">em um só lugar.</span></h2>
            <p className="text-slate-600 max-w-2xl mx-auto text-lg">Esqueça plugins instáveis. Tenha uma plataforma completa.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Megaphone,
                title: 'Disparos em Massa',
                desc: 'Crie listas de contatos e envie ofertas relâmpago com um clique. Acompanhe quem recebeu e quem leu em tempo real.',
                color: 'text-orange-600 bg-orange-50'
              },
              {
                icon: Mic,
                title: 'IA que Ouve Áudio',
                desc: 'Nossa tecnologia transcreve áudios dos clientes instantaneamente e a IA responde no contexto correto. Único no mercado!',
                color: 'text-violet-600 bg-violet-50'
              },
              {
                icon: ShieldCheck,
                title: 'Oficial e Blindado',
                desc: 'Diferente de sistemas piratas, usamos a API Oficial da Meta. Chance de banimento próxima de zero. Durma tranquilo.',
                color: 'text-green-600 bg-green-50'
              },
              {
                icon: Bot,
                title: 'Treinamento Simples',
                desc: 'Cole seus textos de venda, manuais ou PDF e o bot aprende sobre seu produto em segundos. Sem programação.',
                color: 'text-pink-600 bg-pink-50'
              },
              {
                icon: Zap,
                title: '100% em Nuvem',
                desc: 'Não precisa deixar computador ligado ou celular conectado na internet. O sistema roda 24/7 nos nossos servidores.',
                color: 'text-amber-600 bg-amber-50'
              },
              {
                icon: BarChart3,
                title: 'CRM Integrado',
                desc: 'Organize seus clientes por etiquetas (tags), funil de vendas e status. Saiba exatamente quanto você vendeu.',
                color: 'text-cyan-600 bg-cyan-50'
              },
            ].map((feature, idx) => (
              <div
                key={idx}
                className="p-8 rounded-3xl hover:bg-orange-400 border border-slate-200 hover:border-orange-400 hover:shadow-xl hover:shadow-violet-900 transition-all duration-300 hover:-translate-y-1 bg-white group relative"
              >
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110 ${feature.color}`}>
                  <feature.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold group-hover:text-violet-900 transition-colors text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-600 group-hover:text-black transition-colors leading-relaxed font-medium text-sm">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- PREÇOS --- */}
      <section id="precos" className="py-24 bg-[#0f172a] text-white relative overflow-hidden">
        {/* Gradients de Fundo */}
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-violet-900/40 via-slate-900 to-slate-900"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

          {/* Header da Seção */}
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">Escolha o plano ideal para você</h2>
            <p className="text-slate-400 text-lg">Use a plataforma por conta própria ou deixe nossa equipe montar tudo para você.</p>
          </div>

          {/* GRID DE PLANOS (2 Colunas) */}
          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto items-stretch">

            {/* ==============================================
                CARD 1: PLANO PRO (Software + Toggle)
            ============================================== */}
            <div className="p-8 rounded-3xl bg-slate-800/40 border border-slate-700/50 backdrop-blur-sm hover:bg-slate-800/60 transition-all flex flex-col h-full">
              <div className="flex-1">
                <h3 className="text-2xl font-bold mb-2 text-slate-200">Plano Pro</h3>
                <p className="text-sm text-slate-400 mb-6">Acesso completo ao Super Facilita Chat. Você mesmo configura sua IA e fluxos.</p>

                {/* Toggle Mensal/Anual com botões */}
                <div className="mb-8">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 text-center">Escolha seu plano</p>
                  <div className="flex bg-slate-900/80 p-1.5 rounded-xl border border-slate-700/50">
                    <button
                      onClick={() => setCiclo('anual')}
                      className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${ciclo === 'anual'
                          ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
                          : 'text-slate-400 hover:text-slate-200'
                        }`}
                    >
                      Anual
                    </button>
                    <button
                      onClick={() => setCiclo('mensal')}
                      className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${ciclo === 'mensal'
                          ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
                          : 'text-slate-400 hover:text-slate-200'
                        }`}
                    >
                      Mensal
                    </button>
                  </div>
                </div>

               {/* Preço Dinâmico Lendo do Banco */}
                {ciclo === 'anual' ? (
                  <div className="mb-6">
                    <div className="text-sm text-slate-400 line-through mb-1">De R$ 197/mês</div>
                    <div className="flex items-end gap-1 mb-1">
                      <div className="text-xl text-violet-400 font-medium pb-1">12x</div>
                      <div className="text-4xl font-bold text-white">
                         {/* Remove a string "R$" para encaixar no seu layout gigante */}
                         {formatCurrency(parcelaAnual).replace('R$', '').trim()}
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 pb-6 border-b border-slate-700/50">
                      Ou {formatCurrency(precoAnual)} à vista (Economia Massiva)
                    </p>
                  </div>
                ) : (
                  <div className="mb-6">
                    <div className="text-sm text-transparent mb-1">Espaçamento</div>
                    <div className="text-4xl font-bold mb-2">
                       {formatCurrency(precoMensal).replace('R$', '').trim()}
                      <span className="text-lg text-slate-500 font-normal">/mês</span>
                    </div>
                    <p className="text-xs text-slate-500 pb-6 border-b border-slate-700/50">Renovação mensal, cancele quando quiser.</p>
                  </div>
                )}

                <ul className="space-y-4 mb-8 text-slate-300 text-sm">
                  <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-violet-400 shrink-0" /> <strong>Até 3 Números de WhatsApp</strong></li>
                  <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-violet-400 shrink-0" /> IA Gemini (Lê Texto e Transcreve Áudio)</li>
                  <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-violet-400 shrink-0" /> Disparos de Campanhas em Massa</li>
                  <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-violet-400 shrink-0" /> Múltiplos Atendentes (Filas e CRM)</li>
                  <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-violet-400 shrink-0" /> App Android e Painel Web Integrados</li>
                  <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-slate-500 opacity-50 shrink-0" /> Suporte e Tutoriais em Vídeo</li>
                </ul>
              </div>

              <button
                onClick={() => {
                  const planKey = ciclo === 'anual' ? 'pro_anual' : 'pro_mensal';
                  const dbId = ciclo === 'anual' ? idAnual : idMensal;
                  
                  // Manda as duas informações pro Checkout: O apelido e o ID verdadeiro!
                  navigate(`/checkout?plan=${planKey}&dbId=${dbId}`);
                }}
                className="block w-full py-4 rounded-xl border-2 border-slate-600 text-center font-bold text-slate-300 hover:text-white hover:bg-slate-700 hover:border-slate-500 transition-all cursor-pointer"
              >
                Assinar Plano Pro
              </button>
            </div>


            {/* ==============================================
                CARD 2: SUPER AUTOMAÇÃO (Destaque Central)
            ============================================== */}
            <div className="p-8 rounded-3xl bg-gradient-to-b from-violet-700 to-indigo-900 border border-violet-400 shadow-[0_0_40px_rgba(139,92,246,0.3)] relative z-20 transform md:scale-105 flex flex-col h-full">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-orange-500 to-pink-500 text-white text-xs font-bold px-4 py-1.5 rounded-full tracking-widest shadow-lg uppercase whitespace-nowrap">
                Feito Por Nós
              </div>

              <div className="flex-1 mt-2">
                <h3 className="text-2xl font-bold mb-2 text-white">Automação VIP</h3>
                <p className="text-violet-200 text-sm mb-6">A solução definitiva: nós configuramos o seu negócio.</p>

                {/* Sem Preço, Foco no Atendimento */}
                <div className="flex items-center justify-center py-6 mb-2">
                  <div className="text-4xl font-extrabold text-white tracking-tight">Sob Medida</div>
                </div>
                <p className="text-sm text-violet-300/80 mb-6 text-center pb-5 border-b border-violet-500/30">
                  Avaliamos sua operação e construímos os fluxos de venda por você.
                </p>

                <div className="bg-black/20 p-3 rounded-xl mb-6 border border-white/10 backdrop-blur-sm">
                  <p className="text-sm font-bold text-orange-400 text-center flex items-center justify-center gap-2">
                    <Zap className="w-4 h-4 fill-orange-400" /> Vagas limitadas por mês
                  </p>
                </div>

                <ul className="space-y-4 mb-8 text-white font-medium text-sm">
                  <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-orange-400 fill-orange-400/20 shrink-0" /> <strong>Todo o Plano Pro incluso</strong></li>
                  <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-orange-400 fill-orange-400/20 shrink-0" /> Construção de Fluxos no n8n</li>
                  <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-orange-400 fill-orange-400/20 shrink-0" /> Integração com Mercado Pago/Pix</li>
                  <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-orange-400 fill-orange-400/20 shrink-0" /> Reunião de Estratégia de Vendas</li>
                  <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-orange-400 fill-orange-400/20 shrink-0" /> Setup da Conta Business Meta</li>
                </ul>
              </div>

              <a
                href={links.automacao}
                target="_blank" rel="noopener noreferrer"
                className="block w-full py-4 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white text-center font-bold transition-all shadow-[0_0_20px_rgba(249,115,22,0.4)] hover:shadow-[0_0_30px_rgba(249,115,22,0.6)] text-lg hover:-translate-y-1"
              >
                FALAR COM CONSULTOR
              </a>
            </div>

          </div>

          {/* ========================================================= */}
          {/* ZONA DE CONFIANÇA (BYOK + GARANTIA) ALINHADA EM GRID        */}
          {/* ========================================================= */}
          <div className="max-w-5xl mx-auto mt-20 grid md:grid-cols-2 gap-6">
            {/* Bloco 1: Transparência (BYOK) */}
            <div className="p-8 rounded-3xl border border-slate-700 bg-slate-800/30 backdrop-blur-sm flex gap-5 items-start">
              <div className="w-12 h-12 bg-blue-500/10 rounded-full flex items-center justify-center shrink-0 border border-blue-500/20">
                <ShieldCheck className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-white mb-2">Zero taxas escondidas</h4>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Concorrentes cobram "ágio" por cada mensagem. Aqui, você conecta o seu cartão direto na Meta e paga o <strong>preço de custo real</strong> sem marcações abusivas. Liberdade total.
                </p>
              </div>
            </div>

            {/* Bloco 2: Garantia */}
            <div className="p-8 rounded-3xl border border-slate-700 bg-slate-800/30 backdrop-blur-sm flex gap-5 items-start">
              <div className="w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center shrink-0 border border-green-500/20">
                <CheckCircle2 className="w-6 h-6 text-green-400" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-white mb-2">Risco Absolutamente Zero</h4>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Teste a plataforma por <strong>7 dias</strong>. Se você não gostar, não conseguir usar ou achar que não serve para o seu negócio, nós <strong>devolvemos 100% do seu dinheiro</strong>. Sem burocracia.
                </p>
              </div>
            </div>
          </div>

          {/* ========================================================= */}
          {/* BLOCO DE SEGURANÇA (PAGAMENTO) CENTRALIZADO ABAIXO          */}
          {/* ========================================================= */}
          <div className="max-w-3xl mx-auto mt-10 pt-10 border-t border-slate-800 flex flex-col items-center">
            <div className="flex items-center gap-2 mb-5">
              <Lock className="w-4 h-4 text-slate-500" />
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Transação 100% Segura via Kiwify</span>
            </div>

            <div className="flex flex-wrap justify-center gap-3 mb-4">
              <div className="px-4 py-2 bg-slate-900/80 border border-slate-700/50 rounded-lg flex items-center justify-center shadow-inner">
                <span className="text-[#32BCAD] font-black text-xs tracking-wider">PIX</span>
              </div>
              <div className="px-4 py-2 bg-slate-900/80 border border-slate-700/50 rounded-lg flex items-center justify-center italic shadow-inner">
                <span className="text-blue-500 font-black text-xs tracking-wider">VISA</span>
              </div>
              <div className="px-4 py-2 bg-slate-900/80 border border-slate-700/50 rounded-lg flex items-center justify-center shadow-inner">
                <div className="flex -space-x-1.5">
                  <div className="w-3.5 h-3.5 rounded-full bg-[#eb001b] mix-blend-screen"></div>
                  <div className="w-3.5 h-3.5 rounded-full bg-[#f79e1b] mix-blend-screen"></div>
                </div>
                <span className="ml-1.5 text-slate-300 font-bold text-xs tracking-wider">MASTER</span>
              </div>
              <div className="px-4 py-2 bg-slate-900/80 border border-slate-700/50 rounded-lg flex items-center justify-center shadow-inner">
                <span className="text-slate-300 font-bold text-xs tracking-wider">BOLETO</span>
              </div>
            </div>
          </div>

        </div>
      </section>



      {/* --- FAQ --- */}
      <section id="faq" className="py-24 bg-slate-50 relative">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-violet-100 text-violet-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-4 shadow-sm border border-violet-200">
              Tira Dúvidas
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Perguntas Frequentes</h2>
            <p className="text-slate-600">Tudo que você precisa saber antes de transformar seu WhatsApp em uma máquina de vendas.</p>
          </div>

          <div className="space-y-4">
            {[
              {
                q: 'Existem taxas ocultas ou cobrança "por mensagem" no plano?',
                a: 'Não! Aqui nós jogamos limpo. A maioria das plataformas cobra um "ágio" absurdo em cima de cada mensagem. No Super Facilita Chat, você paga apenas a assinatura do nosso software. O custo das mensagens é cobrado a preço de custo (centavos) diretamente no seu cartão cadastrado na Meta (Facebook). Zero taxas ocultas, liberdade total para escalar.'
              },

              {
                q: 'O bot consegue vender e enviar link de Pix?',
                a: 'Sim! A função principal dele é converter leads em vendas. Basta inserir seus links de checkout ou sua chave Pix Copia e Cola no treinamento do bot. Quando o cliente quiser comprar, a IA faz a oferta e envia os dados de pagamento automaticamente.'
              },

              {
                q: 'Não sei nada sobre a API da Meta. Vou conseguir configurar?',
                a: 'Com absoluta certeza! Se você não quer se preocupar com a parte técnica, nosso plano de Automação VIP é o caminho. Muito além de uma simples reunião, nossa equipe de especialistas vai aprovar sua empresa no Facebook e construir os melhores fluxos de vendas sob medida para o seu negócio (incluindo integrações complexas de Pix, Mercado Pago e roteamento de pedidos). Agora, se você optar pelo Plano Pro, fique tranquilo: temos uma área de membros com tutoriais em vídeo passo a passo, mostrando exatamente onde clicar para plugar sua IA e colocar seu bot para rodar rapidamente.'
              },

              {
                q: 'Como o robô aprende sobre o meu negócio? Ele vai inventar respostas?',
                a: 'Você terá um espaço simples no sistema para colar as informações da sua empresa (preços, links, regras e produtos). A Inteligência Artificial (Gemini) será treinada na hora, usando apenas o que você forneceu para responder os clientes de forma humanizada, sem inventar dados.'
              },

              {
                q: 'E se o cliente quiser falar com um humano?',
                a: 'Sem problemas! Pelo nosso painel no computador ou pelo App no seu celular, você vê a conversa em tempo real. Com um clique, você pausa o robô para aquele cliente e assume o atendimento humano. Quando terminar, basta reativar a IA.'
              },
              {
                q: 'Posso usar o meu número atual do WhatsApp?',
                a: 'Sim! Você pode migrar o seu número atual para a API Oficial (ele sairá do aplicativo normal do WhatsApp e rodará direto no nosso painel/app). Porém, muitos clientes preferem comprar um chip novo apenas para a automação e manter o pessoal separado. A escolha é sua!'
              },

              {
                q: 'Existe risco de bloqueio ou banimento do meu número?',
                a: 'O risco é praticamente zero. Diferente de robôs "piratas" (QR Code) que simulam um celular e são banidos toda semana, nós utilizamos a API Oficial da Meta (Cloud API). Trabalhando de forma oficial, seu número fica blindado e extremamente seguro.'
              },
              {
                q: 'O bot realmente ouve e entende os áudios?',
                a: 'Sim, e esse é nosso maior diferencial. Utilizamos a tecnologia do Google Gemini. Quando seu cliente manda um áudio de 1 minuto, nosso sistema transcreve para texto em segundos, a IA lê a transcrição, entende a dúvida e responde (em texto) imediatamente. Você nunca mais perde venda por falta de tempo de ouvir áudio.'
              },

              {
                q: 'Posso disparar campanhas para 10 mil contatos no primeiro dia?',
                a: 'Para garantir a segurança do seu número, a Meta (dona do WhatsApp) exige um "aquecimento". Novos números começam podendo enviar campanhas para 250 contatos por dia. Mantendo uma boa qualidade, a Meta aumenta esse limite rapidamente para 1.000, 10.000 e até 100.000 envios diários.'
              },

              {
                q: 'Preciso deixar o computador ou celular ligado na internet?',
                a: 'Não! O Super Facilita Chat é 100% hospedado em nuvem. Uma vez configurado, você pode desligar seu computador, ficar sem bateria no celular, ou viajar. O robô continuará atendendo, vendendo e disparando campanhas 24 horas por dia.'
              },
              {
                q: 'O aplicativo funciona em iPhone (iOS)?',
                a: 'No momento, nosso App nativo com notificações push é exclusivo para Android. No entanto, o painel do sistema é totalmente responsivo e pode ser acessado pelo navegador Safari de qualquer iPhone ou iPad com a mesma eficiência.'
              },
            ].map((faq, idx) => (
              <details key={idx} className="group bg-white rounded-2xl border border-slate-200 overflow-hidden open:shadow-lg open:border-violet-300 transition-all duration-300">
                <summary className="flex justify-between items-center p-6 cursor-pointer font-bold text-slate-800 hover:text-violet-700 transition-colors list-none select-none">
                  <span className="pr-4">{faq.q}</span>
                  <span className="transition-transform duration-300 group-open:rotate-180 text-violet-500 bg-violet-50 p-1.5 rounded-full shrink-0">
                    <svg fill="none" height="20" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" viewBox="0 0 24 24" width="20"><path d="M6 9l6 6 6-6"></path></svg>
                  </span>
                </summary>
                <div className="p-6 pt-0 text-slate-600 leading-relaxed border-t border-transparent group-open:border-slate-100 mt-2 text-sm md:text-base">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>
      {/* --- BOTÃO FLUTUANTE DO WHATSAPP --- */}
      <a
        href="https://wa.me/5517992060347?text=Ol%C3%A1%2C%20acessei%20o%20site%20do%20Super%20Facilita%20e%20gostaria%20de%20tirar%20d%C3%BAvidas%20com%20um%20consultor."
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Falar no WhatsApp"
        className={`fixed right-6 flex items-center justify-center p-4 rounded-full shadow-2xl bg-[#25D366] text-white group transition-all duration-300 ease-in-out hover:bg-[#20ba5a] hover:scale-110 ${showFloatButton
          ? 'bottom-6 opacity-100 z-50'
          : '-bottom-20 opacity-0 -z-10 pointer-events-none'
          }`}
      >
        {/* Ícone SVG Oficial do WhatsApp  */}
        <svg viewBox="0 0 24 24" className="w-8 h-8 fill-current" xmlns="http://www.w3.org/2000/svg">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.536 0 1.52 1.115 2.99 1.27 3.203.153.213 2.193 3.327 5.313 4.664 1.05.449 1.458.498 1.99.458.59-.038 1.758-.718 2.006-1.413.248-.694.248-1.339.173-1.463-.075-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
        </svg>

        <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-red-500 rounded-full animate-ping"></span>
        <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-red-500 rounded-full border-2 border-white"></span>

        <span className="absolute right-full mr-4 bg-white text-slate-800 text-xs font-bold px-3 py-1.5 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
          Fale com um consultor
        </span>
      </a>

      {/* --- FOOTER --- */}
      <footer ref={footerRef} className="bg-slate-950 border-t border-slate-900 py-12 text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="bg-violet-600 p-1.5 rounded-lg"><Code className="text-white w-5 h-5" /></div>
            <span className="font-bold text-lg text-white">Desenvolvido com ❤️ por <strong className="font-bold text-lg text-violet-400"><a href="https://portfolioalex.com.br/" target="_blank" rel="noopener noreferrer" className="hover:underline">AJSDigital</a></strong></span>
          </div>
          <div className="text-sm">© 2026 Super Facilita Chat. Todos os direitos reservados.</div>
          <div className="flex gap-6 text-sm font-medium">
            <a href="https://superfacilita.com/terms-of-use" className="hover:text-white transition-colors">Termos de Uso</a>
            <a href="https://superfacilita.com/privacy-policy" className="hover:text-white transition-colors">Política de Privacidade</a>
          </div>
        </div>
      </footer>

    </div>
  );
};