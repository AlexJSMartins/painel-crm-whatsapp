//src/tutorials/articles/ConnectMetaArticle.tsx

import { TutorialMedia } from '../../components/TutorialMedia';

export const ConnectMetaArticle = () => (
  <div className="space-y-6 text-slate-700 dark:text-slate-300">
    <p>
      Conectar o seu número à <strong>API Oficial do WhatsApp (Meta)</strong> é o passo mais importante para garantir que sua empresa opere de forma 100% legal, segura e sem riscos de banimentos por uso de sistemas piratas.
    </p>

    <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-600 p-4 rounded-r-lg my-6">
      <p className="font-bold text-blue-800 dark:text-blue-300 mb-1">🤝 Qual é o seu plano?</p>
      <p className="text-sm text-blue-700 dark:text-blue-400">
        Se você está no <strong>Plano com Automação</strong>, não se preocupe com este tutorial! Nossa equipe pega na sua mão e fazemos todo esse processo de conexão juntos em uma call. <br/><br/>
        Se você está no <strong>Plano Pro</strong>, o processo é "faça você mesmo" (DIY). Siga este guia detalhado abaixo com atenção máxima a cada detalhe.
      </p>
    </div>

    {/* PRÉ-REQUISITOS - EXTREMAMENTE IMPORTANTE */}
    <h3 className="text-2xl font-bold mt-10 mb-4 text-slate-900 dark:text-white border-b pb-2 border-slate-200 dark:border-slate-700">
      ⚠️ Pré-Requisitos Obrigatórios (Leia antes de começar)
    </h3>
    
    <div className="space-y-4">
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 p-5 rounded-xl">
        <h4 className="font-bold text-red-800 dark:text-red-300 mb-2 flex items-center gap-2">
          1. O número NÃO PODE estar no aplicativo do WhatsApp!
        </h4>
        <p className="text-sm text-red-700 dark:text-red-400">
          A API Oficial não funciona em paralelo com o aplicativo do celular (WhatsApp Messenger ou Business). Para conectar um número aqui, você precisa ir no aplicativo do seu celular, acessar <strong>Configurações {'>'} Conta {'>'} Apagar minha conta</strong>. <br/>
          <em>Atenção: Fazer apenas o backup e desinstalar o app não resolve. Você precisa excluir a conta do aparelho para liberar o número para a API.</em>
        </p>
      </div>

      <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 p-5 rounded-xl">
        <h4 className="font-bold text-amber-800 dark:text-amber-300 mb-2">
          2. Regras da Meta e Aprovação
        </h4>
        <p className="text-sm text-amber-700 dark:text-amber-400 space-y-2">
          <strong>O Super Facilita Chat fornece apenas a tecnologia de conexão.</strong> Toda a análise de documentos, aprovação do nome de exibição, liberação do número e eventuais bloqueios são de <strong>responsabilidade exclusiva da Meta (Facebook/WhatsApp)</strong>. 
          <br/><br/>
          Não temos controle sobre os prazos deles nem o poder de aprovar ou desbanir números. Siga as regras deles à risca para evitar dores de cabeça.
        </p>
      </div>
    </div>

    {/* PASSO A PASSO */}
    <h3 className="text-2xl font-bold mt-12 mb-4 text-slate-900 dark:text-white border-b pb-2 border-slate-200 dark:border-slate-700">
      Passo a Passo da Conexão
    </h3>

    <h4 className="text-lg font-bold mt-6 mb-2 text-slate-900 dark:text-white">
      Passo 1: Iniciar a Conexão
    </h4>
    <p>
      No painel do Super Facilita, vá no menu lateral esquerdo em <strong>Sistema {'>'} Configurações</strong> e clique no botão azul <strong>Conectar WhatsApp</strong>. Uma janela segura do Facebook será aberta.
    </p>

    <TutorialMedia 
      type="gif-video"
      src="/tutoriais/meta-passo1-conectar.mp4" 
      alt="Botão Conectar WhatsApp nas configurações"
    />

    <h4 className="text-lg font-bold mt-8 mb-2 text-slate-900 dark:text-white">
      Passo 2: Login e Business Manager (BM)
    </h4>
    <p>
      Faça login com a sua conta pessoal do Facebook (aquela que é administradora da Página da sua empresa).
    </p>
    <p>
      A tela seguinte pedirá para você selecionar seu <strong>Portfólio Empresarial (Business Manager - BM)</strong>. 
      Se você já faz anúncios, basta selecionar a sua BM existente. Se você não tem, a própria tela permite criar uma nova na hora. É bem intuitivo!
    </p>

    <TutorialMedia 
      type="gif-video"
      src="/tutoriais/meta-passo2-bm.mp4" 
      alt="Tela do Facebook para selecionar ou criar o Portfólio Empresarial"
      caption="Você pode gerenciar sua BM diretamente pelo link: business.facebook.com"
    />

    <h4 className="text-lg font-bold mt-8 mb-2 text-slate-900 dark:text-white">
      Passo 3: Criando o Perfil do WhatsApp (Atenção ao Nome)
    </h4>
    <p>
      Nesta etapa você criará a sua Conta do WhatsApp Business (WABA) e definirá o <strong>Nome de Exibição</strong>.
    </p>
    <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-lg border border-slate-200 dark:border-slate-700 mb-4">
      <p className="font-bold text-slate-800 dark:text-slate-200 mb-1">🚨 Regra do Nome de Exibição:</p>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        O nome que você digitar <strong>DEVE TER RELAÇÃO CLARA</strong> com o Nome Fantasia ou Razão Social que consta no seu CNPJ, site ou redes sociais. Se você colocar um nome genérico (ex: "Atendimento de Vendas"), a Meta vai rejeitar o seu perfil e você precisará enviar documentação para comprovar a marca.
      </p>
    </div>

    <h4 className="text-lg font-bold mt-8 mb-2 text-slate-900 dark:text-white">
      Passo 4: Adicionando o Número
    </h4>
    <p>
      Agora você vai inserir o seu número de telefone. Lembra do pré-requisito lá em cima? O número não pode estar no app do celular.
    </p>
    <ul className="list-disc pl-6 space-y-2 mb-4">
      <li><strong>Número Novo:</strong> Basta digitar e escolher receber o código por SMS ou Ligação.</li>
      <li><strong>Número Existente em outra Plataforma:</strong> Se o seu número já é da API Oficial, mas estava em outro sistema (como uma automação antiga), você pode usá-lo. O Facebook vai desconectá-lo de lá e migrar para o Super Facilita.</li>
    </ul>

    <h4 className="text-lg font-bold mt-8 mb-2 text-slate-900 dark:text-white">
      Passo 5: Permissões e Cartão de Crédito
    </h4>
    <p>
      A última tela do Facebook pedirá para você confirmar as permissões de acesso (deixe todas marcadas).
    </p>
    <p>
      Nesta tela de sucesso, você verá um botão chamado <strong>Adicionar forma de pagamento</strong>. A Meta cobra alguns centavos de dólar por conversas ativas. <strong>Se você não cadastrar um cartão de crédito no Facebook, seu número será bloqueado para envio de mensagens em poucos dias.</strong>
    </p>
    <p>
      Ao clicar nesse botão, você será direcionado ao portal oficial da Meta para inserir o cartão com segurança.
    </p>

    

    <h4 className="text-lg font-bold mt-8 mb-2 text-slate-900 dark:text-white">
      Passo 6: Vinculando o Número ao Bot
    </h4>
    <p>
      Após concluir tudo no Facebook e clicar em "Concluir", a janelinha vai fechar e você voltará para a tela do Super Facilita Chat. 
      Aguarde alguns segundos até aparecer o aviso de "WhatsApp conectado com sucesso!".
    </p>
    <p>
      Por fim, no card do seu Bot, clique em <strong>Editar (ícone de lápis)</strong>, selecione o número que você acabou de conectar na lista suspensa e clique em <strong>Salvar Bot</strong>.
    </p>

    <TutorialMedia 
      type="gif-video"
      src="/tutoriais/meta-passo6-vincular-bot.mp4" 
      alt="Selecionando o número conectado no menu dropdown do Bot"
      caption="Seu número agora está vinculado à IA do Super Facilita!"
    />

    {/* CAIXA DE GERENCIAMENTO DE NÚMEROS */}
    <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 p-6 rounded-xl my-8">
      <h4 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
        ⚙️ Como Gerenciar e Desvincular Números
      </h4>
      <ul className="space-y-4 text-sm text-slate-700 dark:text-slate-300">
        <li className="flex gap-3">
          <span className="text-xl">✏️</span>
          <div>
            <strong className="text-slate-900 dark:text-white block mb-1">Gerenciar Números</strong>
            Ao lado do botão de "Conectar WhatsApp", você encontra a opção <strong>Gerenciar Números</strong>. Lá você pode editar o nome interno do número (para facilitar sua organização) ou excluí-lo definitivamente do nosso banco de dados.
          </div>
        </li>
        <li className="flex gap-3">
          <span className="text-xl">🔓</span>
          <div>
            <strong className="text-slate-900 dark:text-white block mb-1">Desvincular de um Bot</strong>
            Precisa liberar o número para usar em outro Bot do seu painel? Clique novamente no <strong>ícone de lápis</strong> do Bot atual, abra a lista suspensa e selecione a opção <strong>"Nenhum (Desvincular Número)"</strong>. Ao salvar, o número ficará livre imediatamente.
          </div>
        </li>
      </ul>
    </div>

    {/* STATUS E ACOMPANHAMENTO */}
    <div className="mt-12 p-6 bg-surface border border-border rounded-2xl">
      <h3 className="text-lg font-bold text-text-primary mb-3">
        🔍 Como acompanhar a aprovação da Meta?
      </h3>
      <p className="text-sm text-text-secondary mb-4">
        O processo de verificação da empresa (CNPJ) e do Nome de Exibição leva um tempo (geralmente de algumas horas a alguns dias). Você pode começar a usar o número com limites baixos imediatamente, mas para escalar disparos, você precisa estar aprovado.
      </p>
      <p className="text-sm text-text-secondary mb-4">
        Para acompanhar se o seu número foi deferido, rejeitado, ou se a Meta está pedindo mais documentos, acesse o seu painel de controle oficial:
      </p>
      <a 
        href="https://business.facebook.com/latest/settings/whatsapp_account/" 
        target="_blank" 
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 font-bold text-saas-blue hover:text-blue-700 transition-colors"
      >
        Acessar o Meta Business Suite ➔
      </a>
    </div>

  </div>
);