import React from 'react';
import { Link } from 'react-router-dom';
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
  Play
} from 'lucide-react';

export const LandingPage = () => {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  // Link do Checkout da Kiwify
  const CHECKOUT_LINK = "https://pay.kiwify.com.br/SEU_LINK_AQUI";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-orange-500 selection:text-white">
      
      {/* --- HEADER (Estilo Glassmorphism Dark) --- */}
      <header className="fixed w-full top-0 z-50 bg-slate-900/90 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-tr from-violet-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-violet-500/30">
                <Bot className="text-white w-5 h-5" />
              </div>
              <span className="font-bold text-xl tracking-tight text-white">BotAlex<span className="text-violet-400">.ai</span></span>
            </div>
            
            {/* Desktop Menu */}
            <nav className="hidden md:flex items-center gap-8">
              <a href="#funcionalidades" className="text-slate-300 hover:text-white transition-colors font-medium text-sm">Recursos</a>
              <a href="#precos" className="text-slate-300 hover:text-white transition-colors font-medium text-sm">Planos</a>
              <a href="#faq" className="text-slate-300 hover:text-white transition-colors font-medium text-sm">FAQ</a>
              <Link to="/login" className="text-white font-semibold hover:text-violet-300 transition-colors">Entrar</Link>
              
              {/* BOTÃO DE ALTA CONVERSÃO (Laranja) */}
              <a 
                href={CHECKOUT_LINK} 
                className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-6 py-2.5 rounded-full font-bold transition-all shadow-lg shadow-orange-500/20 hover:shadow-orange-500/40 transform hover:-translate-y-0.5"
              >
                Começar Agora
              </a>
            </nav>

            {/* Mobile Menu Button */}
            <button className="md:hidden text-white" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-slate-900 border-t border-slate-800 p-4 absolute w-full shadow-xl">
            <div className="flex flex-col space-y-4">
              <a href="#funcionalidades" className="text-slate-300 font-medium" onClick={() => setIsMenuOpen(false)}>Recursos</a>
              <a href="#precos" className="text-slate-300 font-medium" onClick={() => setIsMenuOpen(false)}>Planos</a>
              <Link to="/login" className="text-white font-semibold">Entrar</Link>
              <a href={CHECKOUT_LINK} className="bg-orange-500 text-white text-center py-3 rounded-lg font-bold">Começar Agora</a>
            </div>
          </div>
        )}
      </header>

      {/* --- HERO SECTION (Moderno e Impactante) --- */}
      <section className="pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden relative bg-slate-900">
        {/* Efeitos de Fundo (Glow) */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full overflow-hidden">
            <div className="absolute top-[-10%] left-[20%] w-96 h-96 bg-violet-600/30 rounded-full blur-[100px]"></div>
            <div className="absolute bottom-[10%] right-[20%] w-96 h-96 bg-orange-500/10 rounded-full blur-[100px]"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-slate-800/50 border border-slate-700 text-violet-300 px-4 py-1.5 rounded-full text-sm font-semibold mb-8 animate-fade-in-up backdrop-blur-sm">
            <ShieldCheck className="w-4 h-4 fill-violet-500 text-slate-900" />
            <span className="tracking-wide uppercase text-xs">Parceiro Oficial Meta Cloud API</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold text-white tracking-tight mb-8 leading-tight">
            Venda no WhatsApp com <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-pink-500 to-violet-500">Inteligência Artificial Real</span>
          </h1>
          
          <p className="text-xl text-slate-300 mb-12 max-w-2xl mx-auto leading-relaxed font-light">
            O único bot que <strong className="text-white font-semibold">ouve áudios</strong>, entende o contexto e responde como um humano. 
            Segurança oficial, setup em 2 minutos e <span className="text-orange-400 font-bold">zero bloqueios</span>.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-5 justify-center items-center">
            {/* CTA Principal - Laranja Vibrante */}
            <a 
              href={CHECKOUT_LINK} 
              className="w-full sm:w-auto px-8 py-4 bg-orange-500 hover:bg-orange-600 text-white rounded-full font-bold text-lg shadow-xl shadow-orange-500/25 transition-all hover:scale-105 flex items-center justify-center gap-2 ring-4 ring-orange-500/10"
            >
              Criar Conta Grátis
              <ArrowRight className="w-5 h-5" />
            </a>
            
            {/* CTA Secundário - Outline Moderno */}
            <a 
              href="#demo" 
              className="w-full sm:w-auto px-8 py-4 bg-slate-800/50 hover:bg-slate-800 text-white border border-slate-600 hover:border-slate-500 rounded-full font-bold text-lg transition-all flex items-center justify-center gap-2 backdrop-blur-sm"
            >
              <Play className="w-4 h-4 fill-white" />
              Ver Demonstração
            </a>
          </div>

          <div className="mt-16 flex flex-wrap items-center justify-center gap-8 md:gap-12 opacity-60">
            {/* Tech Stack - Estilo Minimalista */}
            <div className="flex items-center gap-2 text-white"><span className="font-bold text-xl">Meta</span> <span className="text-[10px] border border-white/30 rounded px-1.5 py-0.5">Partner</span></div>
            <span className="font-bold text-xl text-white">Google Gemini</span>
            <span className="font-bold text-xl text-white">HostGator</span>
            <span className="font-bold text-xl text-white">Kiwify</span>
          </div>
        </div>
      </section>

      {/* --- PROBLEMA VS SOLUÇÃO (Fundo Claro para Leitura) --- */}
      <section className="py-24 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6 leading-tight">
                Seu cliente manda áudio e <span className="text-violet-600">seu bot antigo trava?</span>
              </h2>
              <p className="text-slate-600 mb-8 text-lg">Pare de perder vendas por usar ferramentas amadoras.</p>
              
              <div className="space-y-6">
                {/* Card Ruim */}
                <div className="flex gap-5 p-5 bg-red-50 rounded-2xl border border-red-100 opacity-70 hover:opacity-100 transition-opacity">
                  <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-red-600 shrink-0 shadow-sm">
                    <X className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-red-900 text-lg">Bots "Gambiarra"</h3>
                    <p className="text-red-800/80 text-sm mt-1">Ignoram áudios, caem toda hora e seu número é banido pelo WhatsApp.</p>
                  </div>
                </div>

                {/* Card Bom (Destaque) */}
                <div className="flex gap-5 p-6 bg-white rounded-2xl border-2 border-violet-100 shadow-xl shadow-violet-200/50 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 bg-violet-600 text-white text-[10px] font-bold px-3 py-1 rounded-bl-lg">RECOMENDADO</div>
                  <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-full flex items-center justify-center text-white shrink-0 shadow-lg shadow-violet-500/30">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-lg group-hover:text-violet-600 transition-colors">Tecnologia BotAlex</h3>
                    <p className="text-slate-600 text-sm mt-2 leading-relaxed">
                      Nossa IA <strong>transcreve áudios</strong> em tempo real, entende gírias e vende 24/7. Tudo via API Oficial (Anti-Ban).
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* --- SIMULAÇÃO (iPhone Style) --- */}
            <div className="relative mx-auto">
                <div className="absolute inset-0 bg-gradient-to-tr from-violet-600 to-orange-400 rounded-3xl blur-2xl opacity-20 transform rotate-6 scale-95"></div>
              <div className="relative bg-slate-900 rounded-[2.5rem] shadow-2xl border-[8px] border-slate-800 p-2 max-w-sm mx-auto overflow-hidden">
                <div className="bg-[#0b141a] rounded-[2rem] h-[500px] overflow-hidden flex flex-col relative">
                    {/* Header Chat */}
                    <div className="bg-[#202c33] p-4 flex items-center gap-3 shadow-md z-10">
                        <div className="w-10 h-10 bg-gradient-to-r from-violet-500 to-indigo-500 rounded-full flex items-center justify-center text-white font-bold text-xs">
                            BA
                        </div>
                        <div>
                            <p className="font-bold text-white text-sm">BotAlex.ai</p>
                            <p className="text-[10px] text-green-400">Online agora</p>
                        </div>
                    </div>

                    {/* Chat Body */}
                    <div className="flex-1 p-4 space-y-4 overflow-hidden bg-[url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png')] opacity-90">
                        
                         {/* User Audio */}
                        <div className="flex justify-end">
                            <div className="bg-[#005c4b] p-3 rounded-l-xl rounded-br-xl max-w-[85%] flex items-center gap-3 shadow-sm min-w-[160px]">
                                <div className="text-green-200"><Mic size={18} /></div>
                                <div className="flex flex-col w-full">
                                    <div className="h-1 bg-green-500/50 w-full rounded flex items-center">
                                        <div className="w-2/3 h-1 bg-white rounded"></div>
                                    </div>
                                    <span className="text-[10px] text-green-100 mt-1 text-right">0:12 • 14:30</span>
                                </div>
                            </div>
                        </div>

                        {/* Bot Thinking */}
                        <div className="flex justify-start">
                            <span className="text-[10px] text-slate-400 italic bg-slate-900/50 px-2 py-1 rounded">Transcrevendo áudio...</span>
                        </div>

                        {/* Bot Response */}
                        <div className="flex justify-start">
                            <div className="bg-[#202c33] text-white p-3 rounded-r-xl rounded-bl-xl max-w-[90%] shadow-sm text-sm leading-relaxed border-l-4 border-violet-500">
                                <p>Ouvi seu áudio! 🎧</p>
                                <p className="mt-2 text-slate-300">Você perguntou sobre a <strong>garantia</strong>, certo?</p>
                                <p className="mt-2">Sim! Temos garantia incondicional de 7 dias. Se não gostar, devolvemos seu dinheiro.</p>
                                <span className="text-[10px] text-slate-500 block text-right mt-1">14:30</span>
                            </div>
                        </div>

                         {/* User Reply */}
                         <div className="flex justify-end">
                            <div className="bg-[#005c4b] text-white p-3 rounded-l-xl rounded-br-xl max-w-[85%] shadow-sm text-sm">
                                Nossa, que top. Quero assinar!
                                <span className="text-[10px] text-green-100 block text-right mt-1">14:31</span>
                            </div>
                        </div>
                    </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- FUNCIONALIDADES (Grid Moderna) --- */}
      <section id="funcionalidades" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Poder total. <span className="text-violet-600">Zero código.</span></h2>
            <p className="text-slate-600 max-w-2xl mx-auto text-lg">Desenvolvido para empreendedores, não para programadores.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { 
                icon: ShieldCheck, 
                title: 'API Oficial Meta', 
                desc: 'Durma tranquilo. Usamos a conexão oficial do WhatsApp Business API. Chance de bloqueio próxima de zero.',
                color: 'text-blue-600 bg-blue-50' 
              },
              { 
                icon: Mic, 
                title: 'IA que Ouve Áudio', 
                desc: 'Nossa inteligência artificial transcreve áudios dos clientes e responde baseado no conteúdo.',
                color: 'text-violet-600 bg-violet-50' 
              },
              { 
                icon: Zap, 
                title: 'Setup em 2 Minutos', 
                desc: 'Sem servidores complexos. Crie sua conta, conecte seu Facebook e pronto. Nuvem de alta velocidade.',
                color: 'text-amber-600 bg-amber-50' 
              },
              { 
                icon: BarChart3, 
                title: 'Dashboard SaaS', 
                desc: 'Painel completo para controlar múltiplos números e ver suas vendas em tempo real.',
                color: 'text-cyan-600 bg-cyan-50' 
              },
              { 
                icon: Bot, 
                title: 'Treinamento Fácil', 
                desc: 'Apenas cole seus textos de venda e o bot aprende sobre seu produto instantaneamente.',
                color: 'text-pink-600 bg-pink-50' 
              },
              // --- APP CARD (Estilo Moderno) ---
              { 
                icon: Smartphone, 
                title: 'App Android Nativo', 
                desc: 'Leve sua operação no bolso. Notificações de vendas e chat em tempo real pelo App.',
                isApp: true
              },
            ].map((feature, idx) => (
              <div 
                key={idx} 
                className={`p-8 rounded-3xl border transition-all duration-300 hover:-translate-y-1 bg-white group relative ${
                  feature.isApp 
                    ? 'border-violet-200 shadow-xl shadow-violet-200/50 ring-1 ring-violet-100' // Destaque App
                    : 'border-slate-100 hover:border-violet-100 hover:shadow-lg hover:shadow-slate-200/50'
                }`}
              >
                {feature.isApp && (
                  <div className="absolute top-4 right-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-lg shadow-green-500/30 tracking-wide">
                    NOVO NA PLAY STORE
                  </div>
                )}

                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110 ${
                  feature.isApp 
                    ? 'bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-lg shadow-violet-500/30' 
                    : feature.color
                }`}>
                  <feature.icon className="w-7 h-7" />
                </div>
                
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed font-medium text-sm">{feature.desc}</p>
                
                {feature.isApp && (
                  <div className="mt-6 inline-flex items-center gap-2 text-violet-700 font-bold text-sm cursor-pointer hover:underline">
                     Baixar Agora <ArrowRight className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- PREÇOS (Dark & Bold) --- */}
      <section id="precos" className="py-24 bg-[#0f172a] text-white relative overflow-hidden">
        {/* Gradients de Fundo */}
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-violet-900/40 via-slate-900 to-slate-900"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">Invista no seu crescimento</h2>
            <p className="text-slate-400 text-lg">Cancele quando quiser. Sem letras miúdas.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto items-end">
            
            {/* Mensal */}
            <div className="p-8 rounded-3xl bg-slate-800/50 border border-slate-700 backdrop-blur-sm hover:bg-slate-800 transition-all">
              <h3 className="text-xl font-bold mb-2 text-slate-200">Mensal</h3>
              <div className="text-4xl font-bold mb-2">R$ 197<span className="text-lg text-slate-500 font-normal">/mês</span></div>
              <p className="text-sm text-slate-500 mb-6">Pagamento recorrente</p>
              
              <ul className="space-y-4 mb-8 text-slate-300 text-sm">
                <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-violet-400"/> 1 Conexão Oficial</li>
                <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-violet-400"/> IA de Texto e Áudio</li>
                <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-violet-400"/> App Android</li>
              </ul>
              <a href={`${CHECKOUT_LINK}?plano=mensal`} className="block w-full py-4 rounded-xl border border-slate-600 text-center font-bold hover:bg-slate-700 transition-colors">Assinar Mensal</a>
            </div>

            {/* ANUAL (Destaque Principal) */}
            <div className="p-8 rounded-3xl bg-gradient-to-b from-violet-700 to-indigo-900 border border-violet-500 shadow-2xl shadow-violet-900/50 relative z-20 transform md:scale-105">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-orange-500 to-pink-500 text-white text-xs font-bold px-4 py-1.5 rounded-full tracking-widest shadow-lg">
                MAIS VENDIDO
              </div>
              
              <h3 className="text-2xl font-bold mb-2 text-white">Anual</h3>
              <p className="text-violet-200 text-sm mb-6">Máxima lucratividade</p>
              
              <div className="flex items-end gap-2 mb-1">
                <div className="text-6xl font-extrabold text-white">R$ 97</div>
                <span className="text-xl text-violet-200 font-medium mb-2">/mês</span>
              </div>
              <p className="text-xs text-violet-300/80 mb-8">R$ 1.164 pago anualmente</p>
              
              <div className="bg-white/10 p-4 rounded-xl mb-8 border border-white/10 backdrop-blur-sm">
                <p className="text-sm font-bold text-orange-300 text-center flex items-center justify-center gap-2">
                    <Zap className="w-4 h-4 fill-orange-300" />
                    Economia de R$ 1.200/ano
                </p>
              </div>

              <ul className="space-y-4 mb-8 text-white font-medium">
                <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-orange-400 fill-orange-400/20"/> <strong>12 Meses de Acesso</strong></li>
                <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-orange-400 fill-orange-400/20"/> Setup Prioritário</li>
                <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-orange-400 fill-orange-400/20"/> Mentoria de Implantação</li>
              </ul>
              
              <a href={`${CHECKOUT_LINK}?plano=anual`} className="block w-full py-4 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-center font-bold transition-all shadow-lg shadow-orange-500/25 text-lg animate-pulse-slow">
                QUERO ECONOMIZAR
              </a>
            </div>

            {/* Semestral */}
            <div className="p-8 rounded-3xl bg-slate-800/50 border border-slate-700 backdrop-blur-sm hover:bg-slate-800 transition-all">
              <div className="absolute -top-3 right-6 bg-slate-700 text-slate-300 text-[10px] font-bold px-2 py-1 rounded">25% OFF</div>
              <h3 className="text-xl font-bold mb-2 text-slate-200">Semestral</h3>
              <div className="text-4xl font-bold mb-2">R$ 147<span className="text-lg text-slate-500 font-normal">/mês</span></div>
              <p className="text-sm text-slate-500 mb-6">Cobrado a cada 6 meses</p>
              
              <ul className="space-y-4 mb-8 text-slate-300 text-sm">
                <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-violet-400"/> Tudo do plano mensal</li>
                <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-violet-400"/> Setup Acelerado</li>
                <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-violet-400"/> Consultoria de IA (1h)</li>
              </ul>
              <a href={`${CHECKOUT_LINK}?plano=semestral`} className="block w-full py-4 rounded-xl border border-slate-600 text-center font-bold hover:bg-slate-700 transition-colors">Assinar Semestral</a>
            </div>

          </div>
        </div>
      </section>

      {/* --- FAQ (Clean) --- */}
      <section id="faq" className="py-24 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12 text-slate-900">Dúvidas Comuns</h2>
          
          <div className="space-y-4">
            {[
              { q: 'Por que a API Oficial é melhor?', a: 'Diferente dos bots que usam QR Code (Web Scraping) e caem toda hora, a API Oficial é fornecida pela própria Meta. É estável, segura e feita para negócios sérios.' },
              { q: 'Como funciona a IA de áudio?', a: 'Usamos tecnologia avançada (Gemini) para converter o áudio do seu cliente em texto instantaneamente. O bot lê, processa e responde em texto. Tudo automático.' },
              { q: 'É difícil configurar?', a: 'Não! É um SaaS. Você cria a conta, faz login com seu Facebook e pronto. Não precisa instalar nada.' },
            ].map((faq, idx) => (
              <details key={idx} className="group bg-slate-50 rounded-2xl border border-slate-100 overflow-hidden open:bg-white open:shadow-lg transition-all duration-300">
                <summary className="flex justify-between items-center p-6 cursor-pointer font-bold text-slate-800 hover:text-violet-600 transition-colors list-none">
                  {faq.q}
                  <span className="transition-transform group-open:rotate-180 text-violet-500">
                    <svg fill="none" height="24" shapeRendering="geometricPrecision" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="24"><path d="M6 9l6 6 6-6"></path></svg>
                  </span>
                </summary>
                <div className="p-6 pt-0 text-slate-600 leading-relaxed border-t border-slate-100/50 mt-2">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="bg-slate-950 border-t border-slate-900 py-12 text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="bg-violet-600 p-1.5 rounded-lg"><Bot className="text-white w-5 h-5" /></div>
            <span className="font-bold text-lg text-white">BotAlex.ai</span>
          </div>
          <div className="text-sm">
            © 2026 BotAlex Inc. Todos os direitos reservados.
          </div>
          <div className="flex gap-6 text-sm font-medium">
            <a href="#" className="hover:text-white transition-colors">Termos</a>
            <a href="#" className="hover:text-white transition-colors">Privacidade</a>
            <a href="#" className="hover:text-white transition-colors">Suporte</a>
          </div>
        </div>
      </footer>
    </div>
  );
};