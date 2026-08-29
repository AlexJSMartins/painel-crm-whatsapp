
import { TutorialMedia } from '../../components/TutorialMedia';

export const CreateContactArticle = () => (
  <div className="space-y-6 text-slate-700 dark:text-slate-300">
    <p>
      Adicionar contatos manualmente e iniciar uma conversa da maneira correta é fundamental para manter a saúde do seu número no WhatsApp e evitar banimentos pela Meta.
    </p>
    <p>
      Siga este passo a passo para cadastrar um lead e enviar a primeira mensagem com segurança.
    </p>

    <h3 className="text-xl font-bold mt-10 mb-4 text-slate-900 dark:text-white">
      Passo 1: Criando o Novo Contato
    </h3>
    <p>
      No menu lateral, acesse a tela de <strong>Contatos</strong> e clique no botão <strong>+ Novo Contato</strong> no canto superior direito.
    </p>
    
    <ul className="list-disc pl-6 space-y-3 mb-6">
      <li><strong>Empresa (Tenant):</strong> Selecione a empresa/número (WABA) pelo qual você vai se comunicar.</li>
      <li><strong>Nome Completo:</strong> Digite o nome do seu lead.</li>
      <li>
        <strong>Tags Iniciais (Opcional):</strong> Você não precisa adicionar tags neste momento se não quiser. Elas podem ser adicionadas depois, individualmente no chat, ou em massa na tela de Disparos.
      </li>
    </ul>

    {/* Alerta importante sobre o formato do telefone */}
    <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-600 p-4 rounded-r-lg my-6">
      <p className="font-semibold text-blue-800 dark:text-blue-300 mb-1">📱 Formato Obrigatório do Telefone</p>
      <p className="text-sm text-blue-700 dark:text-blue-400">
        O número de WhatsApp deve conter o <strong>Código do País + DDD + Número</strong>, tudo junto, sem espaços ou símbolos (como + ou -).<br/>
        <span className="block mt-2 font-mono bg-white/50 dark:bg-black/20 p-2 rounded">
          ✅ <strong>Correto:</strong> 5511999998888 <br/>
          ❌ <strong>Incorreto:</strong> +55 (11) 99999-8888
        </span>
      </p>
    </div>

    <TutorialMedia 
      type="gif-video"
      src="/tutoriais/criando-contato.mp4" 
      alt="Vídeo mostrando o preenchimento do formulário de novo contato"
      caption="Preencha os dados e clique em Salvar."
    />

    <h3 className="text-xl font-bold mt-10 mb-4 text-slate-900 dark:text-white">
      Passo 2: Abrindo a Conversa e Pausando a Automação
    </h3>
    <p>
      Com o contato salvo, vá até o menu <strong>Conversas</strong>. Selecione o contato que você acabou de criar.
    </p>
    <p>
      Como você vai fazer um atendimento manual, clique no botão superior direito do chat para <strong>Pausar a Automação (Bot)</strong>. Isso irá liberar o teclado para você, para <strong>despausar</strong> o bot para que ele assuma o atendimento, click no botão no canto superior direito novamente.
    </p>

    <TutorialMedia 
      type="gif-video"
      src="/tutoriais/pausando-bot-chat.mp4" 
      alt="Vídeo mostrando como selecionar o contato no chat e pausar o bot"
      caption="Pause o Bot Ativo antes de assumir o atendimento humano."
    />

    <h3 className="text-xl font-bold mt-10 mb-4 text-slate-900 dark:text-white">
      Passo 3: Enviando a Primeira Mensagem (A Regra de Ouro)
    </h3>
    <p>
      Como este cliente não enviou nenhuma mensagem para você nas últimas 24 horas, a <strong>Janela de 24h está fechada</strong>. 
    </p>

    {/* Alerta de Risco Severo - Blindagem da sua Empresa */}
    <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-600 p-5 rounded-r-lg my-6">
      <p className="font-bold text-red-800 dark:text-red-300 mb-2 flex items-center gap-2">
        ⚠️ ATENÇÃO: Risco de Bloqueio pela Meta
      </p>
      <div className="text-sm text-red-700 dark:text-red-400 space-y-2">
        <p>
          Para iniciar uma conversa com a janela fechada, é <strong>obrigatório</strong> clicar no botão <strong>Selecionar Template</strong> e enviar um modelo pré-aprovado.
        </p>
        <p>
          Embora o sistema possua o botão <em>"Liberar Teclado"</em> para forçar a digitação, <strong>NÃO utilize essa opção para a primeira mensagem</strong>. Tentar burlar a regra da janela enviando texto livre resultará na não entrega da mensagem e em alto risco de bloqueio definitivo do seu número pela Meta.
        </p>
        <p className="font-semibold mt-2">
          A Super Facilita não se responsabiliza por banimentos de números decorrentes do mau uso do envio de mensagens fora de templates.
        </p>
      </div>
    </div>

    <p>
      Clique em <strong>Selecionar Template</strong>, escolha o modelo desejado (ex: um lembrete ou saudação) e preencha as variáveis dinâmicas caso o modelo exija. Em seguida, clique em <strong>Enviar</strong>.
    </p>

    <TutorialMedia 
      type="gif-video"
      src="/tutoriais/enviando-template-primeira-mensagem.mp4" 
      alt="Vídeo mostrando o envio do template preenchendo as variáveis"
      caption="O template é enviado na mesma hora para o WhatsApp do cliente."
    />

    <h3 className="text-xl font-bold mt-10 mb-4 text-slate-900 dark:text-white">
      Passo 4: Interação Livre Liberada!
    </h3>
    <p>
      Assim que o cliente interagir com o seu template (clicando em um botão de resposta rápida ou enviando qualquer mensagem de texto), a mágica acontece: <strong>a janela de 24 horas é aberta!</strong>
    </p>
    <p>
      A partir desse momento, o teclado é liberado automaticamente e você pode conversar de forma totalmente livre, enviando textos normais, áudios, imagens e PDFs sem restrições.
    </p>

    <TutorialMedia 
      type="gif-video"
      src="/tutoriais/conversa-livre-apos-resposta.mp4" 
      alt="Vídeo mostrando o cliente respondendo e o teclado sendo liberado para conversa normal"
      caption="Janela aberta: agora você pode conversar normalmente com seu lead!"
    />
  </div>
);