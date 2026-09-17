// src/tutorials/articles/MetaPaymentArticle.tsx

import { Link } from 'react-router-dom';
import { TutorialMedia } from '../../components/TutorialMedia';

export const MetaPaymentArticle = () => (
  <div className="space-y-6 text-slate-700 dark:text-slate-300 leading-relaxed">
    
    <p className="text-base sm:text-lg">
      Após conectar o seu número oficial no Super Facilita Chat, existe uma etapa que <strong>não pode ser ignorada</strong>: vincular uma forma de pagamento oficial diretamente nos servidores da Meta (Facebook).
    </p>

    {/* ALERTA PRINCIPAL */}
    <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-600 p-5 rounded-r-xl my-6 shadow-sm">
      <h4 className="font-bold text-red-800 dark:text-red-300 text-base mb-2 flex items-center gap-2">
        🚨 ALERTA CRÍTICO: O "Combustível" do seu WhatsApp Oficial
      </h4>
      <p className="text-sm text-red-700 dark:text-red-400">
        Nossa plataforma opera com <strong>zero ágio por mensagem</strong> (você não paga taxas escondidas para nós). Porém, a Meta cobra alguns centavos diretamente por conversas ativas. <br className="hidden sm:block" />
        <strong>Se você não cadastrar um cartão de crédito no painel da Meta, o seu número será bloqueado para envio de mensagens em poucos dias.</strong>
      </p>
    </div>

    <h3 className="text-2xl font-bold mt-10 mb-4 text-slate-900 dark:text-white border-b pb-2 border-slate-200 dark:border-slate-700">
      Passo a Passo: Como Cadastrar o Cartão na Meta
    </h3>

    {/* PASSO 1 - CARTÃO */}
    <div className="space-y-3 pt-2">
      <h4 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <span className="flex items-center justify-center w-7 h-7 rounded-full bg-saas-blue text-white text-xs font-black">1</span>
        Acessar as Contas do WhatsApp
      </h4>
      <p>
        Acesse o link oficial de gerenciamento de Contas do WhatsApp da Meta: <br />
        <a 
          href="https://business.facebook.com/latest/settings/whatsapp_account/" 
          target="_blank" 
          rel="noopener noreferrer" 
          className="font-bold text-saas-blue hover:underline inline-flex items-center gap-1 mt-1"
        >
          👉 Acessar Contas do WhatsApp no Meta Business Suite
        </a>
      </p>

      { <TutorialMedia 
        type="image"
        src="/tutoriais/opcao_contas_whats.png" 
        alt="Lista de Contas do WhatsApp no Meta Business Suite"
        caption="Na guia 'Contas', selecione 'Contas do WhatsApp'."
      /> }
    </div>

    {/* PASSO 2 - CARTÃO */}
    <div className="space-y-3 pt-6">
      <h4 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <span className="flex items-center justify-center w-7 h-7 rounded-full bg-saas-blue text-white text-xs font-black">2</span>
        Acessar as Configurações de Pagamento
      </h4>
      <p className="text-sm sm:text-base">
        Ao selecionar a sua conta do WhatsApp, acesse as opções para localizar a seção de cobrança vinculada ao seu número. É aqui que o Facebook gerencia o saldo, as faturas e a linha de crédito atribuída à sua API.
      </p>
      <TutorialMedia 
        type="image"
        src="/tutoriais/confi_pag.png" 
        alt="Configurações de pagamento da conta do WhatsApp"
        caption="Acesse as opções de cobrança clicando em 'Configurações de pagamento'."
      />
    </div>

    {/* PASSO 3 - CARTÃO */}
    <div className="space-y-3 pt-6">
      <h4 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <span className="flex items-center justify-center w-7 h-7 rounded-full bg-saas-blue text-white text-xs font-black">3</span>
        Localizar o Botão "Adicionar forma de pagamento"
      </h4>
      <p className="text-sm sm:text-base">
        Na área de <strong>Cobrança e Pagamentos</strong>, localize a caixa <em>Formas de pagamento</em> e clique no botão azul <strong>"Adicionar forma de pagamento"</strong>.
      </p>
      
      <div className="bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-600 p-4 rounded-r-lg my-3">
        <p className="font-bold text-amber-800 dark:text-amber-300 text-xs sm:text-sm mb-1">
          💡 Ponto de Atenção importante:
        </p>
        <p className="text-xs sm:text-sm text-amber-700 dark:text-amber-400">
          Você precisa ser o <strong>Administrador</strong> do Gerenciador de Negócios (Business Manager) do Facebook. Se esse botão não estiver clicável, significa que sua conta do Facebook não tem permissão financeira total neste negócio.
        </p>
      </div>

      <TutorialMedia 
        type="image"
        src="/tutoriais/add_form_pag.png" 
        alt="Painel de Formas de Pagamento na Meta"
        caption="Clique no botão destacado para iniciar a vinculação do cartão."
      />
    </div>

    {/* PASSO 4 - CARTÃO */}
    <div className="space-y-3 pt-6">
      <h4 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <span className="flex items-center justify-center w-7 h-7 rounded-full bg-saas-blue text-white text-xs font-black">4</span>
        Confirmar Localização e Moeda
      </h4>
      <p className="text-sm sm:text-base">
        Uma janela será exibida para confirmar os dados de cobrança. Preste muita atenção nestes campos antes de avançar:
      </p>

      <ul className="list-disc pl-6 space-y-2 text-sm">
        <li><strong>País/Região:</strong> Mantenha selecionado <strong>Brasil</strong>.</li>
        <li><strong>Moeda:</strong> Certifique-se de que está em <strong>Real brasileiro (BRL)</strong> ou na moeda que deseja para o faturamento.</li>
        <li><strong>Fuso horário:</strong> Deixe no seu horário padrão.</li>
        <li><strong>Forma de pagamento:</strong> Deixe marcada a opção <strong>"Cartão de crédito ou de débito"</strong>.</li>
      </ul>

      
    </div>

    {/* PASSO 5 - CONCLUSÃO DO CARTÃO */}
    <div className="space-y-3 pt-6">
      <h4 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <span className="flex items-center justify-center w-7 h-7 rounded-full bg-saas-blue text-white text-xs font-black">5</span>
        Inserir os Dados do Cartão e Salvar
      </h4>
      <p className="text-sm sm:text-base">
        Após clicar em "Avançar", a Meta exibirá o formulário de inserção do cartão. Agora basta preencher:
      </p>

      <div className="bg-slate-100 dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700">
        <ul className="space-y-2 text-sm">
          <li>💳 <strong>Nome no Cartão:</strong> Exatamente como impresso.</li>
          <li>🔢 <strong>Número do Cartão:</strong> Os números do seu cartão de crédito (físico ou virtual).</li>
          <li>📅 <strong>Data de Validade:</strong> Mês e Ano (MM/AA).</li>
          <li>🔒 <strong>Código de Segurança (CVV):</strong> Os 3 dígitos no verso.</li>
        </ul>
      </div>

      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 italic mt-2">
        *Segurança: Seus dados de pagamento são inseridos dentro do ambiente criptografado da própria Meta. Nós da Super Facilita Chat não temos acesso nem armazenamos as informações do seu cartão.
      </p>
    </div>

    {/* REFERÊNCIA PARA A VERIFICAÇÃO DA EMPRESA */}
    <div className="mt-12 p-6 bg-saas-blue/5 border border-saas-blue/20 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
      <div>
        <h4 className="font-bold text-saas-blue text-lg mb-1">Próximo Passo: Escalar Disparos</h4>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Cartão cadastrado? Ótimo! Agora aprenda como verificar o seu CNPJ na Meta para poder enviar mensagens para milhares de pessoas.
        </p>
      </div>
      <Link 
        to="/help/verificacao-meta" 
        className="shrink-0 bg-saas-blue text-white px-5 py-2.5 rounded-xl font-bold hover:bg-blue-700 transition-colors text-sm"
      >
        Verificar Empresa ➔
      </Link>
    </div>

  </div>
);