// src/tutorials/articles/MetaVerificationArticle.tsx

import { Link } from 'react-router-dom';
import { TutorialMedia } from '../../components/TutorialMedia';

export const MetaVerificationArticle = () => (
  <div className="space-y-6 text-slate-700 dark:text-slate-300 leading-relaxed">
    
    <p className="text-base sm:text-lg">
      Você pode começar a usar o seu número de WhatsApp com limites baixos imediatamente. No entanto, para escalar seus disparos (campanhas em massa) e garantir o funcionamento correto da API Oficial, a Meta exige que você comprove que a sua empresa existe.
    </p>

    {/* REFERÊNCIA PARA O CADASTRO DO CARTÃO */}
    <div className="bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-600 p-4 rounded-r-lg my-6">
      <p className="font-bold text-amber-800 dark:text-amber-300 text-sm mb-1 flex items-center gap-2">
        ⚠️ Antes de começar: Você já cadastrou seu cartão?
      </p>
      <p className="text-sm text-amber-700 dark:text-amber-400">
        Se você ainda não cadastrou um cartão de crédito no painel da Meta, o seu número será bloqueado em poucos dias. <br className="hidden sm:block" />
        <Link to="/help/cadastro-cartao-meta" className="font-bold underline hover:text-amber-900 dark:hover:text-amber-200">
          Clique aqui para ver o tutorial de como cadastrar o cartão primeiro.
        </Link>
      </p>
    </div>

    <h3 className="text-2xl font-bold mt-10 mb-4 text-slate-900 dark:text-white border-b pb-2 border-slate-200 dark:border-slate-700">
      Passo a Passo: Como Verificar Sua Empresa
    </h3>

    {/* PASSO 1 */}
    <div className="space-y-3 pt-4">
      <h4 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <span className="flex items-center justify-center w-7 h-7 rounded-full bg-saas-blue text-white text-xs font-black">1</span>
        Acessar o Centro de Segurança
      </h4>
      <p className="text-sm sm:text-base">
        Acesse o seu painel do <strong>Gerenciador de Negócios (Business Manager)</strong>. No menu lateral esquerdo, vá em <strong>Configurações</strong> e depois clique em <strong>Informações da Empresa</strong> procure por <strong>Verificação da Empresa</strong>. <br className="hidden sm:block" />
      </p>
      <TutorialMedia 
        type="image"
        src="/tutoriais/img-1.png" 
        alt="Centro de Segurança no Gerenciador de Negócios"
        caption="Localize e clique em 'Iniciar verificação' na seção Verificação da empresa."
      />
    </div>

    {/* PASSO 2 */}
    <div className="space-y-3 pt-6">
      <h4 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <span className="flex items-center justify-center w-7 h-7 rounded-full bg-saas-blue text-white text-xs font-black">2</span>
        Preencher as Informações da Empresa
      </h4>
      <p className="text-sm sm:text-base">
        Na tela seguinte, clique em <strong>Começar</strong>. Você deverá preencher o nome da organização (Razão Social ou Nome Fantasia), o endereço completo, um telefone e o CNPJ. 
      </p>
      <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 my-3">
        <p className="font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm mb-1">
          💡 Ponto de Atenção importante:
        </p>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          As informações digitadas <strong>devem ser exatamente iguais</strong> aos documentos que você vai enviar depois (como o Cartão CNPJ ou Alvará). Letras ou acentos divergentes podem gerar recusa automática da Meta.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <TutorialMedia 
          type="image"
          src="/tutoriais/image2.png" 
          alt="Tela de início da verificação da empresa"
        />
        <TutorialMedia 
          type="image"
          src="/tutoriais/image32.png" 
          alt="Formulário de preenchimento dos detalhes da organização"
        />
      </div>
    </div>

    {/* PASSO 3 */}
    <div className="space-y-3 pt-6">
      <h4 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <span className="flex items-center justify-center w-7 h-7 rounded-full bg-saas-blue text-white text-xs font-black">3</span>
        Encontrar a Organização (Registros Públicos)
      </h4>
      <p className="text-sm sm:text-base">
        A Meta fará uma busca rápida baseada nas informações fornecidas. Se ela não encontrar nenhum registro público ou se os dados estiverem incorretos, marque a opção indicando que não encontrou sua empresa. Em seguida, selecione o país (<strong>Brasil</strong>).
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <TutorialMedia 
          type="image"
          src="/tutoriais/image16.png" 
          alt="Tela de seleção da organização em registros públicos"
        />
        <TutorialMedia 
          type="image"
          src="/tutoriais/image22.png" 
          alt="Seleção do país da organização"
        />
      </div>
    </div>

    {/* PASSO 4 */}
    <div className="space-y-3 pt-6">
      <h4 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <span className="flex items-center justify-center w-7 h-7 rounded-full bg-saas-blue text-white text-xs font-black">4</span>
        Adicionar Documentos Comprobatórios
      </h4>
      <p className="text-sm sm:text-base">
        Como a Meta não encontrou sua empresa automaticamente, você precisará provar que ela existe. Você deve fazer o upload de documentos oficiais (em formato PDF, JPG ou PNG) que comprovem tanto o <strong>Nome Legal</strong> quanto o <strong>Endereço/Telefone</strong>.
      </p>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        O documento mais recomendado e aceito rapidamente no Brasil é o <strong>Cartão CNPJ</strong> atualizado ou o seu <strong>Contrato Social</strong>.
      </p>
      
      <div className="max-w-md mx-auto">
        <TutorialMedia 
          type="image"
          src="/tutoriais/image11.png" 
          alt="Tela de envio de documentos comprobatórios (Cartão CNPJ)"
          caption="Faça o upload do seu Cartão CNPJ nos campos solicitados."
        />
      </div>
    </div>

    {/* PASSO 5 */}
    <div className="space-y-3 pt-6">
      <h4 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <span className="flex items-center justify-center w-7 h-7 rounded-full bg-saas-blue text-white text-xs font-black">5</span>
        Confirmar Contato (Envio do Código)
      </h4>
      <p className="text-sm sm:text-base">
        Por fim, você deverá escolher uma forma de confirmar a conexão com a empresa: por <strong>E-mail</strong> ou por <strong>Telefone (Ligação/SMS)</strong>.
      </p>
      <ul className="list-disc pl-6 space-y-2 text-sm text-slate-600 dark:text-slate-400">
        <li>Se optar pelo <strong>E-mail</strong>, a Meta enviará um código para o domínio do seu site.</li>
        <li>Se optar pelo <strong>Telefone</strong>, o número precisará estar ativo para receber uma chamada de voz automática ou um SMS com o código na mesma hora.</li>
      </ul>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
        <TutorialMedia 
          type="image"
          src="/tutoriais/image19.png" 
          alt="Opções de método de contato"
          caption="1. Escolha como quer receber o código."
        />
        <TutorialMedia 
          type="image"
          src="/tutoriais/image36.png" 
          alt="Confirmação de e-mail"
          caption="2a. Se for Email: preencha seu domínio."
        />
        <TutorialMedia 
          type="image"
          src="/tutoriais/image6.png" 
          alt="Confirmação de telefone para ligação"
          caption="2b. Se for Telefone: confirme o idioma da ligação/SMS."
        />
        <TutorialMedia 
          type="image"
          src="/tutoriais/image18.png" 
          alt="Inserção do código de confirmação"
          caption="3. Digite o código de 6 dígitos recebido."
        />
      </div>
    </div>

    {/* PASSO 6 */}
    <div className="space-y-3 pt-6">
      <h4 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <span className="flex items-center justify-center w-7 h-7 rounded-full bg-saas-blue text-white text-xs font-black">6</span>
        Aguardar Análise
      </h4>
      <p className="text-sm sm:text-base">
        Após digitar o código e concluir, aparecerá a mensagem confirmando o envio.
      </p>
      <div className="bg-slate-100 dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 mt-2">
        <p className="text-sm text-slate-600 dark:text-slate-400">
           A Meta informa que a análise leva aproximadamente 2 dias úteis. Durante esse período, você já pode conferir o <strong>Status da Conta</strong> na aba de <strong>Informações da Empresa</strong> no seu painel para validar o andamento.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <TutorialMedia 
          type="image"
          src="/tutoriais/image23.png" 
          alt="Aviso de informações enviadas"
        />
        <TutorialMedia 
          type="image"
          src="/tutoriais/Captura de tela 2026-09-16 213132.png" 
          alt="Aba de Informações da Empresa"
        />
      </div>
    </div>

  </div>
);