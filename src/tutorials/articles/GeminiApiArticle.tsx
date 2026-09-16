// src/tutorials/articles/GeminiApiArticle.tsx

import { TutorialMedia } from '../../components/TutorialMedia';

export const GeminiApiArticle = () => (
  <div className="space-y-6 text-slate-700 dark:text-slate-300">
    <p>
      Para que o seu robô consiga conversar com seus clientes como um ser humano real (ouvindo áudios e entendendo intenções complexas), você precisa conectá-lo ao "cérebro" da Inteligência Artificial do Google: o <strong>Gemini</strong>.
    </p>

    <div className="bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-600 p-4 rounded-r-lg my-6">
      <p className="font-bold text-amber-800 dark:text-amber-300 mb-1">⚠️ O que é uma Chave de API?</p>
      <p className="text-sm text-amber-700 dark:text-amber-400">
        A Chave de API (API Key) é como uma "senha exclusiva" que liga o seu painel do Super Facilita à sua conta do Google. <strong>Nunca compartilhe essa chave publicamente ou envie para terceiros</strong>, pois ela está atrelada aos seus limites de uso.
      </p>
    </div>

    <h3 className="text-2xl font-bold mt-10 mb-4 text-slate-900 dark:text-white border-b pb-2 border-slate-200 dark:border-slate-700">
      Como gerar sua Chave do Gemini
    </h3>

    {/* VÍDEO 1 - GERAR CHAVE */}
    <TutorialMedia 
      type="video"
      src="/tutoriais/api_gemini.mp4" 
      alt="Pesquisando pela API do Gemini"
      caption="Assista ao vídeo acima para ver como pesquisar e gerar a sua chave no Google AI Studio."
    />

    <h4 className="text-lg font-bold mt-8 mb-2 text-slate-900 dark:text-white">
      Passo 1: Acesse o Google AI Studio
    </h4>
    <p>
      Conforme mostrado no vídeo, pesquise por "api gemini" no Google ou acesse diretamente o portal oficial para desenvolvedores do Google através do link abaixo: <br/>
      <a href="https://aistudio.google.com/" target="_blank" rel="noopener noreferrer" className="font-bold text-saas-blue hover:underline">
        👉 Acessar o Google AI Studio
      </a>
    </p>
    <p>
      Faça login usando a sua conta do Google (pode ser o seu Gmail corporativo ou pessoal).
    </p>

    <h4 className="text-lg font-bold mt-8 mb-2 text-slate-900 dark:text-white">
      Passo 2: Gerar a Chave (Get API Key)
    </h4>
    <ul className="list-decimal pl-6 space-y-3 mb-4">
      <li>No menu lateral esquerdo do painel do Google, clique na opção <strong>"Get API Key"</strong> (ou Obter chave de API).</li>
      <li>Clique no botão azul chamado <strong>"Create API Key"</strong>.</li>
      <li>Você verá uma janela para escolher um projeto. Clique em <strong>"Create API key in a new project"</strong> (Criar chave em um novo projeto). O Google cuidará de criar o ambiente para você.</li>
    </ul>

    <h4 className="text-lg font-bold mt-8 mb-2 text-slate-900 dark:text-white">
      Passo 3: Copiar e colar no Super Facilita
    </h4>
    <p>
      Uma janela aparecerá com uma longa sequência de letras, números e símbolos misturados. <strong>Esta é a sua chave!</strong>
    </p>
    <ul className="list-disc pl-6 space-y-2 mb-4">
      <li>Clique no botão de <strong>Copiar</strong> ao lado da chave.</li>
      <li>Volte para o painel do Super Facilita Chat.</li>
      <li>No menu lateral, acesse <strong>Sistema {'>'} Configurações</strong>.</li>
      <li>Localize o campo <strong>Chave da API do Gemini</strong>, cole o código que você copiou e clique em <strong>Salvar</strong>.</li>
    </ul>

    <hr className="my-12 border-slate-200 dark:border-slate-700" />

    {/* ========================================================================= */}
    {/* NOVA SEÇÃO: CONFIGURAÇÃO DE RECARGA (PRÉ-PAGO)                            */}
    {/* ========================================================================= */}

    <h3 className="text-2xl font-bold mt-10 mb-4 text-slate-900 dark:text-white border-b pb-2 border-slate-200 dark:border-slate-700">
      A etapa MAIS IMPORTANTE: Ativar a Recarga Automática (Pré-Pago)
    </h3>
    
    <p className="text-lg font-medium text-slate-800 dark:text-slate-200">
      Após cadastrar sua conta, criar a chave e colar no Super Facilita, você <strong>precisa</strong> transformar a sua API em "Pré-Paga" adicionando a recarga automática.
    </p>

    <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-600 p-5 rounded-r-xl my-6 shadow-sm">
      <p className="font-bold text-red-800 dark:text-red-300 mb-2 flex items-center gap-2">
        🚨 ALERTA CRÍTICO: Seu robô VAI PARAR se você pular isso!
      </p>
      <p className="text-sm text-red-700 dark:text-red-400">
        O Google possui um limite gratuito de testes muito pequeno. Se você apenas colar a chave no sistema e começar a vender, <strong>a sua IA vai travar e parar de responder no meio do atendimento</strong> (Erro 429 de falta de créditos). <br/><br/>
        <strong>Aviso:</strong> Se você ainda não ativou a recarga automática no Google Cloud, você <strong>terá que fazer isso agora mesmo</strong> para garantir que seu número continue funcionando sem quedas.
      </p>
    </div>

    {/* {/* VÍDEO 2 - RECARGA 
    <TutorialMedia 
      type="video"
      src="/tutoriais/2026-09-14 22-52-59_2.mp4" 
      alt="Como configurar a recarga automática no Google AI Studio"
      caption="Assista ao vídeo para entender como transformar sua conta em Pré-Paga."
    />
 */}
    <h4 className="text-lg font-bold mt-10 mb-2 text-slate-900 dark:text-white">
      Passo 4: Localize a aba de Projetos
    </h4>
    <p>
      No menu lateral esquerdo do Google AI Studio, clique na opção <strong>"Projetos"</strong>.
    </p>
    <TutorialMedia 
      type="image"
      src="/tutoriais/Captura de tela 2026-09-15 220947.png" 
      alt="Aba de projetos no menu lateral"
    />

    <h4 className="text-lg font-bold mt-10 mb-2 text-slate-900 dark:text-white">
      Passo 5: Acesse a sua Conta de Faturamento
    </h4>
    <p>
      Na lista de projetos que aparecer na tela, olhe para a coluna <strong>"Nível de faturamento"</strong> e clique no link azul escrito <strong>"Minha conta de faturamento"</strong> (ou o nome que você deu ao cadastrar o cartão).
    </p>
    <TutorialMedia 
      type="image"
      src="/tutoriais/Captura de tela 2026-09-15 221022.png" 
      alt="Acessando a conta de faturamento do projeto"
    />

    <h4 className="text-lg font-bold mt-10 mb-2 text-slate-900 dark:text-white">
      Passo 6: Clique em Configurar Recarga
    </h4>
    <p>
      Dentro do painel de faturamento, localize a seção de <em>Saldo de crédito</em> e clique no botão azul <strong>"Configurar a recarga automática"</strong>.
    </p>
    <TutorialMedia 
      type="image"
      src="/tutoriais/Captura de tela 2026-09-15 221150.png" 
      alt="Botão para configurar a recarga automática"
    />

    <h4 className="text-lg font-bold mt-10 mb-2 text-slate-900 dark:text-white">
      Passo 7: Como configurar o "Tanque de Combustível" (O Gatilho)
    </h4>
    
    <p className="mb-4">
      Nesta janela final, você vai definir duas coisas: o <strong>Valor da Recarga</strong> e o <strong>Gatilho de Saldo</strong>.
    </p>

    <div className="bg-slate-100 dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 mb-6">
      <h5 className="font-bold text-slate-900 dark:text-slate-100 mb-2 text-lg">⛽ Entendendo o Gatilho (O Tanque de Combustível)</h5>
      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed mb-4">
        Imagine que a sua IA do Gemini é um carro e os créditos do Google são o combustível. Você não pode deixar o combustível zerar no meio da estrada (durante o atendimento a um cliente). 
      </p>
      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        O gatilho funciona como um <strong>frentista automático</strong>. Quando você diz para o Google: <em>"Quando o meu saldo de crédito ficar abaixo de R$ 40,00"</em>, você está avisando que o tanque entrou na reserva. Nesse exato momento, o Google aciona o seu cartão e injeta o <em>"Valor da Recarga"</em> (ex: R$ 100,00) instantaneamente. <strong>Isso garante que o seu robô nunca pare de funcionar.</strong>
      </p>
    </div>

    <TutorialMedia 
      type="image"
      src="/tutoriais/Captura de tela 2026-09-15 221258.png" 
      alt="Definindo os valores da recarga e o gatilho"
    />

    <ul className="list-disc pl-6 space-y-3 mb-6">
      <li><strong>Valor da recarga:</strong> Selecione ou digite um valor. Sugerimos no mínimo <strong>R$ 100,00</strong> para contas empresariais.</li>
      <li><strong>Quando o saldo ficar abaixo de:</strong> Defina o seu gatilho de segurança. Sugerimos <strong>R$ 40,00</strong>.</li>
      <li>Clique no botão azul <strong>Ativar a recarga automática</strong> para concluir.</li>
    </ul>

    <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800/50 p-5 rounded-xl mt-8">
      <h4 className="font-bold text-green-800 dark:text-green-300 mb-2 flex items-center gap-2">
        🎁 Aproveitando os $300 Dólares do Google!
      </h4>
      <p className="text-sm text-green-700 dark:text-green-400">
        A melhor parte dessa configuração é que novas contas do Google Cloud recebem cerca de <strong>$300 dólares de bônus</strong> para usar em 90 dias. Ao ativar a recarga automática, você desbloqueia o seu robô para processar milhares de conversas, e o Google vai usar primeiro esse saldo de bônus! O seu cartão só será cobrado de verdade lá na frente, quando esse bônus acabar.
      </p>
    </div>

  </div>
);