
import { TutorialMedia } from '../../components/TutorialMedia';

export const CreateFunnelArticle = () => (
  <div className="space-y-6 text-slate-700 dark:text-slate-300">
    <p>
      Chegou a hora de dar vida à sua automação! O <strong>Funil de Vendas</strong> é o coração do Super Facilita Chat. É aqui que você constrói a sequência de mensagens que o cliente vai receber e define as respostas inteligentes para quebrar objeções.
    </p>

    {/* Alerta Estratégico - Múltiplos Funis */}
    <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-600 p-5 rounded-r-lg my-8">
      <p className="font-bold text-blue-800 dark:text-blue-300 mb-2 flex items-center gap-2">
        💡 Dica PRO: Vários funis no mesmo número? Sim!
      </p>
      <div className="text-sm text-blue-700 dark:text-blue-400 space-y-2">
        <p>
          Você pode ter dezenas de funis rodando no mesmo robô (número de WhatsApp). O que diferencia qual funil o cliente vai entrar é o <strong>Produto Vinculado</strong> e as <strong>Palavras-chave Globais</strong> daquele funil.
        </p>
        <p>
          <strong>Exemplo:</strong> Se você vende um "Plano Anual" e um "Plano Mensal", crie um funil para cada. Se o cliente digitar <em>"quero o plano anual"</em>, ele entra no Funil A. Se digitar <em>"quero o plano mensal"</em>, entra no Funil B. A Inteligência Artificial faz esse roteamento sozinha!
        </p>
      </div>
    </div>

    <h3 className="text-xl font-bold mt-10 mb-4 text-slate-900 dark:text-white">
      Passo 1: Configurações Básicas
    </h3>
    <p>
      Acesse <strong>Funil de Vendas</strong> no menu lateral e clique em <strong>+ Novo Funil</strong>. Na barra lateral esquerda, preencha os dados:
    </p>
    <ul className="list-disc pl-6 space-y-3 mb-6">
      <li><strong>Produto Vinculado:</strong> Escolha o produto que criamos no passo anterior.</li>
      <li><strong>Palavras-chave Globais:</strong> O sistema puxa automaticamente as palavras do produto, mas você pode editar. É exatamente isso que o lead precisa digitar para "dar o start" neste funil principal.</li>
    </ul>

    <TutorialMedia 
      type="gif-video"
      src="/tutoriais/funil-passo1-config.mp4" 
      alt="Vídeo mostrando o preenchimento da barra lateral esquerda com produto e palavras-chave"
      caption="Vincule o produto e confira as palavras-chave que vão acionar o início da conversa.
      Construa sua sequência lógica. A mídia é enviada de forma 100% nativa para o cliente."
    />

    <h3 className="text-xl font-bold mt-10 mb-4 text-slate-900 dark:text-white">
      Passo 2: O Fluxo Principal
    </h3>
    <p>
      Na aba <strong>Fluxo Principal</strong>, você vai montar a sequência ideal de vendas como se fossem blocos de Lego. Clique nos botões na parte inferior para adicionar Textos, Imagens, Áudios ou Vídeos.
    </p>
    <p>
      <strong>A Mágica do Delay:</strong> Embaixo de cada bloco, você configura os <em>"segundos antes de enviar"</em>. Use isso para parecer humano! Coloque 2 segundos em um texto curto, e 5 segundos antes de um áudio para simular que você está gravando na hora.
    </p>

    

    <h3 className="text-xl font-bold mt-12 mb-4 text-slate-900 dark:text-white">
      Passo 3: Gatilhos (Respostas Inteligentes)
    </h3>
    <p>
      A aba <strong>Gatilhos</strong> é o seu "Plano B". E se no meio da negociação o cliente perguntar sobre a garantia? Ou disser que está com medo de tomar bloqueio? Você cadastra essas quebras de objeção aqui!
    </p>

    {/* A Regra de Ouro da IA - Reduzir Custos e Mídias */}
    <div className="bg-purple-50 dark:bg-purple-900/20 border-l-4 border-purple-600 p-5 rounded-r-lg my-8 shadow-sm">
      <p className="font-bold text-purple-800 dark:text-purple-300 mb-3 flex items-center gap-2">
        🧠 Como a IA pensa (e como economizar muito!)
      </p>
      <div className="text-sm text-purple-700 dark:text-purple-400 space-y-4">
        <p>
          Quando o cliente manda uma mensagem, o sistema segue uma <strong>ordem de prioridade</strong>:
        </p>
        <ol className="list-decimal pl-5 space-y-1 font-medium">
          <li>Ele olha seus Gatilhos (aqui na tela de Funil).</li>
          <li>Se não achar nada, ele pede para a IA do Google formular uma resposta sozinha usando seu Prompt livre.</li>
        </ol>
        <div className="bg-purple-100 dark:bg-purple-900/50 p-3 rounded border border-purple-200 dark:border-purple-800/50 mt-2">
          <strong>Por que ter vários gatilhos é incrível?</strong><br/>
          Quanto mais gatilhos prontos você tiver, menos o robô precisa "pensar" na IA. Isso <strong>zera o risco de alucinação</strong> (a resposta sai perfeita, com a sua cópia exata) e <strong>reduz drasticamente o seu custo</strong> de consumo com a API do Google Gemini.
        </div>
        <div className="flex items-start gap-2 text-red-700 dark:text-red-400 font-bold mt-2">
          <span className="text-lg leading-none">⚠️</span>
          <p>
            A IA de texto não envia Imagens, Áudios ou PDFs sozinha! A única forma de disparar mídias para o cliente no modo automático é cadastrando elas dentro de um <strong>Fluxo Principal</strong> ou em um <strong>Gatilho</strong>.
          </p>
        </div>
      </div>
    </div>

    <p>
      Clique em <strong>+ Novo Gatilho</strong>, defina o assunto (ex: Garantia) e digite as palavras-chave que o cliente usaria (ex: <code>tem garantia, funciona mesmo, devolução</code>). Depois, monte o bloquinho de texto ou áudio com a sua resposta matadora!
    </p>

    <TutorialMedia 
      type="gif-video"
      src="/tutoriais/funil-passo3-gatilhos.mp4" 
      alt="Vídeo mostrando a criação de gatilhos de quebra de objeção"
      caption="Crie gatilhos para as dúvidas mais comuns dos seus clientes."
    />

    <h3 className="text-xl font-bold mt-10 mb-4 text-slate-900 dark:text-white">
      Pronto!
    </h3>
    <p>
      Basta clicar em <strong>Salvar Funil</strong>. Com seu Produto e Funil criados, sua automação já está pronta para dominar as vendas e capturar leads enquanto você dorme.
    </p>

  </div>
);