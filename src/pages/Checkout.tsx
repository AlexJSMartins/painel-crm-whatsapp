import { useState, useMemo, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
// Adicionado o ícone Copy
import { CreditCard, QrCode, FileText, CheckCircle, ShieldCheck, Copy } from 'lucide-react';
import api from '../services/api'; 
import { toast } from '../ui/use-toast'; 



// ==========================================
// 1. DICIONÁRIO DE PLANOS
// ==========================================
const PLANOS_DISPONIVEIS: Record<string, any> = {
  pro_mensal: {
    idBanco: import.meta.env.VITE_PLAN_ID_MENSAL || "",
    nome: "Plano Profissional (Mensal)",
    descricao: "Acesso completo à automação, renovação mês a mês.",
    precoTexto: "R$ 109,90",
    precoValor: 109.90,
    periodo: "/mês",
    permiteParcelamento: false,
    recursos: [
      "Até 3 Números de WhatsApp",
      "IA Gemini (Lê Texto e Transcreve Áudio)",
      "Disparos de Campanhas em Massa",
      "Múltiplos Atendentes (CRM)"
    ]
  },
  pro_anual: {
    idBanco: import.meta.env.VITE_PLAN_ID_ANUAL || "",
    nome: "Plano Profissional (Anual)",
    descricao: "Acesso completo por 1 ano inteiro com desconto massivo.",
    precoTexto: "R$ 958,00",
    precoValor: 958.00,
    periodo: "/ano",
    permiteParcelamento: true,
    maxParcelas: 12,
    recursos: [
      "Até 3 Números de WhatsApp",
      "IA Gemini (Lê Texto e Transcreve Áudio)",
      "Disparos de Campanhas em Massa",
      "Economia de R$ 360,80 no ano",
    ]
  }
};

const calcularParcelas = (valor: number, maxParcelas: number) => {
  const taxaMensal = 0.0292; 
  const opcoes = [];
  for (let i = 1; i <= maxParcelas; i++) {
    if (i === 1) {
      opcoes.push({ parcelas: 1, valorParcela: valor, total: valor });
    } else {
      const pmt = valor * (taxaMensal * Math.pow(1 + taxaMensal, i)) / (Math.pow(1 + taxaMensal, i) - 1);
      opcoes.push({ parcelas: i, valorParcela: pmt, total: pmt * i });
    }
  }
  return opcoes;
};

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
};

export default function CheckoutForm() {

  // ==========================================
  // 2. ESTADOS E VARIÁVEIS
  // ==========================================

  // Obtém os parâmetros da URL para determinar o plano selecionado
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const planoKey = searchParams.get("plan") || "pro_mensal";
  const dbId = searchParams.get("dbId") || import.meta.env.VITE_PLAN_ID_MENSAL;

  // 1. Inicia com o layout visual do dicionário estático
  const [planoSelecionado, setPlanoSelecionado] = useState(
    PLANOS_DISPONIVEIS[planoKey] || PLANOS_DISPONIVEIS["pro_mensal"]
  );

  // 2. Busca o valor real no banco de dados assim que a tela abre
  useEffect(() => {
    if (!dbId) return;

    api.get('/saas-plans/public')
      .then(res => {
        const planos = res.data;
        const planoReal = planos.find((p: any) => p.id === dbId);

        if (planoReal) {
          // 3. Substitui apenas os preços e nomes pelos dados do Banco!
          setPlanoSelecionado((prev: any) => ({
            ...prev,
            idBanco: planoReal.id,
            nome: planoReal.name,
            precoValor: Number(planoReal.price),
            precoTexto: new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(planoReal.price))
          }));
        }
      })
      .catch(err => console.error("Erro ao puxar preço do plano:", err));
  }, [dbId]);

  
  const [paymentMethod, setPaymentMethod] = useState("CREDIT_CARD");
  const [installmentCount, setInstallmentCount] = useState(1);
  const [loading, setLoading] = useState(false);
  
  // NOVO ESTADO: Segura os dados do PIX para exibir na tela
  const [pixData, setPixData] = useState<{ encodedImage: string; payload: string } | null>(null);

  const [formData, setFormData] = useState({
    name: "", email: "", password: "", tenantName: "", cpfCnpj: "", phone: "",
    postalCode: "", addressNumber: "", cardNumber: "", cardName: "", cardExpiry: "", cardCvv: ""
  });

  useEffect(() => {
    if (planoSelecionado.permiteParcelamento) {
      setInstallmentCount(planoSelecionado.maxParcelas);
    } else {
      setInstallmentCount(1);
    }
  }, [planoKey, planoSelecionado]);

  const opcoesParcelamento = useMemo(() => {
    if (!planoSelecionado.permiteParcelamento) return [];
    return calcularParcelas(planoSelecionado.precoValor, planoSelecionado.maxParcelas);
  }, [planoSelecionado]);

  const parcelaAtual = opcoesParcelamento.find(op => op.parcelas === installmentCount) 
    || { valorParcela: planoSelecionado.precoValor, total: planoSelecionado.precoValor };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    let { name, value } = e.target;
    
    // Máscaras automáticas
    if (name === "cardExpiry") {
      value = value.replace(/\D/g, "");
      if (value.length > 2) value = value.replace(/^(\d{2})(\d)/, "$1/$2");
    }
    if (name === "cardNumber") {
      value = value.replace(/\D/g, "");
    }

    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const dbId = searchParams.get("dbId") || planoSelecionado.idBanco;

      const payload = {
        name: formData.name, email: formData.email, password: formData.password,
        tenantName: formData.tenantName,
        cpfCnpj: formData.cpfCnpj.replace(/\D/g, ''),
        phone: formData.phone.replace(/\D/g, ''),
        planId: dbId, billingType: paymentMethod,
        ...(paymentMethod === 'CREDIT_CARD' && {
          cardNumber: formData.cardNumber.replace(/\s/g, ''), cardName: formData.cardName,
          cardExpiry: formData.cardExpiry, cardCvv: formData.cardCvv,
          installments: installmentCount,
          postalCode: formData.postalCode.replace(/\D/g, ''), addressNumber: formData.addressNumber
        })
      };

      const response = await api.post('/checkout/process', payload);
      const paymentInfo = response.data.paymentInfo;

      if (paymentMethod === 'PIX') {
        if (paymentInfo.pix) {
          // Muda o estado e a tela exibe o QR Code na hora!
          setPixData(paymentInfo.pix);
          toast({ title: "PIX Gerado!", description: "Escaneie o código para liberar seu acesso.", className: "bg-green-600 text-white" });
        } else if (paymentInfo.invoiceUrl) {
           // Fallback caso a imagem não tenha chegado
           window.location.href = paymentInfo.invoiceUrl;
        }
      } else if (paymentMethod === 'BOLETO') {
        toast({ title: "Boleto Gerado!", description: "Redirecionando para impressão..." });
        window.location.href = paymentInfo.boletoUrl || paymentInfo.invoiceUrl;
      } else {
        toast({ title: "Pagamento Aprovado! 🎉", description: "Sua conta foi criada. Faça o login abaixo para começar!", className: "bg-green-600 text-white" });
        navigate('/login');
      }

    } catch (error: any) {
       console.error(error);
       toast({ title: "Pagamento Recusado", description: error.response?.data?.message || "Erro no pagamento.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  // Copia o código do PIX para a área de transferência
  const handleCopyPix = () => {
    if (pixData?.payload) {
      navigator.clipboard.writeText(pixData.payload);
      toast({ title: "Copiado! 📋", description: "Chave Pix copiada para a área de transferência." });
    }
  };

  const isCardWithInstallments = paymentMethod === "CREDIT_CARD" && planoSelecionado.permiteParcelamento;

  return (
    <main className="min-h-screen bg-page flex flex-col md:flex-row font-sans">
      
      {/* ========================================== */}
      {/* BARRA LATERAL */}
      {/* ========================================== */}
      <section className="bg-[#0F172A] text-white md:h-screen md:sticky md:top-0 md:min-w-[350px] lg:min-w-[420px] p-8 flex flex-col overflow-y-auto scrollbar-hide">
        <div className="flex items-center gap-3 mb-8 shrink-0">
          <div className="w-12 h-12 flex items-center justify-center bg-white/5 rounded-xl p-2">
            <img src="/logo.svg" alt="Logo" className="w-full h-full object-contain" />
          </div>
          <h2 className="text-2xl font-bold">Super Facilita</h2>
        </div>
        
        <div className="bg-white/10 p-6 rounded-xl mb-8 border border-white/10 backdrop-blur-sm shrink-0">
          <h3 className="text-lg font-semibold mb-2 text-white">{planoSelecionado.nome}</h3>
          <p className="text-slate-400 text-sm mb-4">{planoSelecionado.descricao}</p>
          
          {isCardWithInstallments && installmentCount > 1 && !pixData ? (
            <div className="mb-2">
              <div className="flex items-end gap-1 mb-1">
                <div className="text-xl text-violet-400 font-medium pb-1">{installmentCount}x</div>
                <div className="text-5xl font-bold text-white">{formatCurrency(parcelaAtual.valorParcela)}</div>
              </div>
              <p className="text-xs text-slate-400 font-normal border-t border-slate-700/50 pt-2 mt-2">
                Total com juros: {formatCurrency(parcelaAtual.total)}
              </p>
            </div>
          ) : (
            <div className="mb-2">
               <div className="text-4xl font-bold text-white">
                 {planoSelecionado.precoTexto} <span className="text-sm font-normal text-slate-400">{planoSelecionado.periodo}</span>
               </div>
               <p className="text-xs text-slate-400 font-normal border-t border-slate-700/50 pt-2 mt-2">
                À vista no {paymentMethod === 'PIX' ? 'Pix' : paymentMethod === 'BOLETO' ? 'Boleto' : 'Cartão sem juros'}
              </p>
            </div>
          )}
        </div>

        <ul className="space-y-4 text-sm text-slate-300 mb-8 shrink-0">
          {planoSelecionado.recursos.map((recurso: string, idx: number) => (
             <li key={idx} className="flex items-center gap-3"><CheckCircle className="text-[#0EA5E9] shrink-0" size={20} /> {recurso}</li>
          ))}
        </ul>

        <div className="mt-auto pt-6 border-t border-slate-700/50 space-y-4 shrink-0">
          <div className="flex items-start gap-3 bg-white/5 p-4 rounded-xl border border-white/5">
            <ShieldCheck className="text-blue-400 shrink-0 mt-0.5" size={20} />
            <div>
              <h4 className="text-sm font-bold text-white">Zero taxas escondidas</h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">Pague o custo real da Meta. Sem "ágio" abusivo por mensagem.</p>
            </div>
          </div>
          <div className="flex items-start gap-3 bg-white/5 p-4 rounded-xl border border-white/5">
            <CheckCircle className="text-green-400 shrink-0 mt-0.5" size={20} />
            <div>
              <h4 className="text-sm font-bold text-white">Risco Absolutamente Zero</h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">Teste por 7 dias. Devolvemos 100% do dinheiro se não gostar.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================== */}
      {/* FORMULÁRIO PRINCIPAL OU TELA DO PIX */}
      {/* ========================================== */}
      <section className="w-full max-w-3xl mx-auto py-10 px-6 lg:px-12 flex-1">
        
        {pixData ? (
          /* --- INTERFACE DO QR CODE PIX --- */
          <div className="card p-8 text-center animate-in fade-in zoom-in slide-in-from-bottom-5 duration-500 max-w-md mx-auto mt-10 border-2 border-[#32BCAD] shadow-lg shadow-[#32BCAD]/20">
            
            <div className="w-16 h-16 bg-[#32BCAD]/10 text-[#32BCAD] flex items-center justify-center rounded-full mx-auto mb-4">
              <QrCode size={32} />
            </div>

            <h2 className="text-2xl font-bold text-text-primary mb-2">Pague com PIX</h2>
            <p className="text-sm text-text-secondary mb-8 leading-relaxed">
              Abra o app do seu banco, escolha <strong>Ler QR Code</strong> e aponte a câmera para a imagem abaixo:
            </p>
            
            <div className="bg-white p-4 rounded-2xl inline-block border-4 border-slate-100 shadow-sm mb-8 relative">
              <img 
                src={`data:image/jpeg;base64,${pixData.encodedImage}`} 
                alt="QR Code PIX" 
                className="w-56 h-56 object-contain" 
              />
            </div>
            
            <p className="text-sm font-bold text-text-primary mb-3">Ou copie a chave Pix Copia e Cola:</p>
            
            <div className="flex items-stretch gap-2 bg-surface p-2 rounded-xl border border-border">
               <input 
                 type="text" 
                 readOnly 
                 value={pixData.payload} 
                 className="flex-1 bg-transparent px-3 text-xs text-text-secondary outline-none font-mono" 
               />
               <button 
                 onClick={handleCopyPix}
                 className="bg-[#32BCAD] text-white p-3 rounded-lg hover:bg-[#28998d] transition-colors flex items-center justify-center shrink-0 shadow-sm hover:scale-105"
                 title="Copiar Código"
               >
                 <Copy size={18} />
               </button>
            </div>

            <div className="mt-8 pt-6 border-t border-border flex flex-col items-center justify-center gap-2">
               <div className="animate-spin w-5 h-5 border-2 border-text-secondary border-t-transparent rounded-full"></div>
               <p className="text-xs text-text-secondary">
                 Aguardando pagamento... O acesso será liberado instantaneamente.
               </p>
            </div>
          </div>

        ) : (

          /* --- FORMULÁRIO DE CHECKOUT NORMAL --- */
          <form onSubmit={handleSubmit} className="space-y-10 animate-in fade-in">
            <div className="card p-6 md:p-8">
              <h3 className="text-xl text-text-primary font-bold mb-6 flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-saas-primary/10 text-saas-primary flex items-center justify-center text-sm">1</span>
                Crie sua Conta
              </h3>
              <div className="grid sm:grid-cols-2 gap-5">
                <div><label className="input-label mb-2 block text-sm font-bold">Nome Completo</label><input type="text" name="name" required onChange={handleInputChange} className="input-field" placeholder="João da Silva" /></div>
                <div><label className="input-label mb-2 block text-sm font-bold">CPF ou CNPJ</label><input type="text" name="cpfCnpj" required onChange={handleInputChange} className="input-field" placeholder="000.000.000-00" /></div>
                <div><label className="input-label mb-2 block text-sm font-bold">Nome da Empresa</label><input type="text" name="tenantName" required onChange={handleInputChange} className="input-field" placeholder="Minha Loja" /></div>
                <div><label className="input-label mb-2 block text-sm font-bold">WhatsApp</label><input type="tel" name="phone" required onChange={handleInputChange} className="input-field" placeholder="(11) 99999-9999" /></div>
                <div><label className="input-label mb-2 block text-sm font-bold">E-mail</label><input type="email" name="email" required onChange={handleInputChange} className="input-field" placeholder="joao@email.com" /></div>
                <div><label className="input-label mb-2 block text-sm font-bold">Senha de Acesso</label><input type="password" name="password" required onChange={handleInputChange} className="input-field" placeholder="••••••••" /></div>
              </div>
            </div>

            <div className="card p-6 md:p-8">
              <h3 className="text-xl text-text-primary font-bold mb-6 flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-saas-primary/10 text-saas-primary flex items-center justify-center text-sm">2</span>
                Forma de Pagamento
              </h3>
              <div className="grid sm:grid-cols-3 gap-4 mb-8">
                <label className={`py-4 rounded-xl border-2 cursor-pointer flex flex-col items-center gap-2 transition-all ${paymentMethod === 'CREDIT_CARD' ? 'border-saas-primary bg-saas-primary/5 text-saas-primary shadow-sm' : 'border-border bg-surface text-text-secondary hover:border-saas-primary/30'}`}><input type="radio" name="method" className="sr-only" checked={paymentMethod === "CREDIT_CARD"} onChange={() => setPaymentMethod("CREDIT_CARD")} /><CreditCard size={28} /><span className="text-sm font-bold">Cartão</span></label>
                <label className={`py-4 rounded-xl border-2 cursor-pointer flex flex-col items-center gap-2 transition-all ${paymentMethod === 'PIX' ? 'border-[#32BCAD] bg-[#32BCAD]/5 text-[#32BCAD] shadow-sm' : 'border-border bg-surface text-text-secondary hover:border-saas-primary/30'}`}><input type="radio" name="method" className="sr-only" checked={paymentMethod === "PIX"} onChange={() => setPaymentMethod("PIX")} /><QrCode size={28} /><span className="text-sm font-bold">Pix</span></label>
                <label className={`py-4 rounded-xl border-2 cursor-pointer flex flex-col items-center gap-2 transition-all ${paymentMethod === 'BOLETO' ? 'border-saas-primary bg-saas-primary/5 text-saas-primary shadow-sm' : 'border-border bg-surface text-text-secondary hover:border-saas-primary/30'}`}><input type="radio" name="method" className="sr-only" checked={paymentMethod === "BOLETO"} onChange={() => setPaymentMethod("BOLETO")} /><FileText size={28} /><span className="text-sm font-bold">Boleto</span></label>
              </div>

              {paymentMethod === "CREDIT_CARD" && (
                <div className="bg-page/50 p-6 rounded-xl space-y-5 border border-border animate-in fade-in slide-in-from-top-2">
                  <h4 className="text-xs font-bold text-text-secondary uppercase tracking-wider flex items-center gap-2"><ShieldCheck size={16} className="text-green-500" /> Dados Seguros</h4>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2"><input type="text" name="cardNumber" value={formData.cardNumber} required onChange={handleInputChange} maxLength={16} className="input-field" placeholder="Número do Cartão (0000000000000000)" /></div>
                    <div className="sm:col-span-2"><input type="text" name="cardName" required onChange={handleInputChange} className="input-field" placeholder="Nome impresso no Cartão" /></div>
                    <div><input type="text" name="cardExpiry" value={formData.cardExpiry} required onChange={handleInputChange} maxLength={7} className="input-field" placeholder="Validade (MM/AAAA)" /></div>
                    <div><input type="text" name="cardCvv" required onChange={handleInputChange} maxLength={4} className="input-field" placeholder="CVV (123)" /></div>
                    {planoSelecionado.permiteParcelamento && (
                      <div className="sm:col-span-2 mt-2">
                        <label className="text-xs font-bold text-text-secondary uppercase tracking-wider block mb-2">Número de Parcelas</label>
                        <select name="installments" value={installmentCount} onChange={(e) => setInstallmentCount(Number(e.target.value))} className="input-field bg-white dark:bg-[#111418] cursor-pointer">
                          {opcoesParcelamento.map(op => <option key={op.parcelas} value={op.parcelas}>{op.parcelas}x de {formatCurrency(op.valorParcela)} {op.parcelas > 1 ? `(Total: ${formatCurrency(op.total)})` : 'sem juros'}</option>)}
                        </select>
                      </div>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="col-span-2"><input type="text" name="postalCode" required onChange={handleInputChange} maxLength={9} className="input-field" placeholder="CEP (00000000)" /></div>
                    <div><input type="text" name="addressNumber" required onChange={handleInputChange} className="input-field" placeholder="Nº Residência" /></div>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4">
              <button type="submit" disabled={loading} className="btn-primary w-full py-4 text-lg">
                {loading ? "Gerando Pagamento..." : (paymentMethod === "PIX" ? "Gerar PIX Inteligente" : paymentMethod === "BOLETO" ? "Gerar Boleto" : installmentCount > 1 ? `Assinar Agora (${installmentCount}x de ${formatCurrency(parcelaAtual.valorParcela)})` : `Assinar Agora (${planoSelecionado.precoTexto})`)}
              </button>
            </div>
          </form>
        )}
      </section>
    </main>
  );
}
