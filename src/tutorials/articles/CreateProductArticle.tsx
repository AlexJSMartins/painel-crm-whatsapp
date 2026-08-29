
import { TutorialMedia } from '../../components/TutorialMedia';

export const CreateProductArticle = () => (
  <div className="space-y-6 text-slate-700 dark:text-slate-300">
    
    {/* Alerta de Fluxo de Trabalho */}
    <div className="bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-500 p-4 rounded-r-lg mb-8">
      <p className="font-bold text-amber-800 dark:text-amber-300 mb-1 flex items-center gap-2">
        ⚠️ Importante: Ordem de Criação
      </p>
      <p className="text-sm text-amber-700 dark:text-amber-400">
        Sempre cadastre seus <strong>Produtos</strong> primeiro. Eles são a base do seu catálogo. Somente após ter o produto salvo aqui, ele ficará disponível para ser selecionado na tela de criação de <strong>Funis de Vendas</strong>.
      </p>
    </div>

    <p>
      O <strong>Catálogo de Produtos</strong> é onde você cadastra o que vende para que o Super Facilita Chat saiba exatamente qual Funil acionar quando o cliente demonstrar interesse.
    </p>

    <h3 className="text-xl font-bold mt-10 mb-4 text-slate-900 dark:text-white">
      Passo 1: Acessando o Catálogo
    </h3>
    <p>
      No menu lateral esquerdo, sob a seção <strong>Gestão</strong>, clique em <strong>Produtos</strong>. Depois, clique no botão <strong>+ Novo Produto</strong> no canto superior direito.
    </p>

    <TutorialMedia 
      type="gif-video"
      src="/tutoriais/produto-passo1-acessar.mp4" 
      alt="Vídeo mostrando o clique no menu Produtos e no botão Novo Produto"
      caption="Abra a tela de criação para cadastrar um novo item no catálogo."
    />

    <h3 className="text-xl font-bold mt-10 mb-4 text-slate-900 dark:text-white">
      Passo 2: Preenchendo os Dados Básicos
    </h3>
    <p>No formulário que se abrir, preencha as informações principais:</p>
    <ul className="list-disc pl-6 space-y-3 mb-6">
      <li><strong>Loja Vinculada:</strong> Selecione qual número/empresa (WABA) fará a venda deste produto.</li>
      <li><strong>Nome do Produto:</strong> O nome oficial do que você está vendendo (ex: <em>Mentoria Acelerador</em> ou <em>Super Facilita - Plano Pro</em>).</li>
      <li><strong>Descrição:</strong> Uma breve explicação sobre o que é o produto.</li>
      <li><strong>Link de Pagamento (Checkout):</strong> Cole o link da sua plataforma de vendas (Kiwify, Hotmart, etc).</li>
    </ul>

    <TutorialMedia 
      type="image"
      src="/tutoriais/produto-passo2-dados-basicos.webp" 
      alt="Print mostrando o preenchimento de nome, descrição e link de checkout"
      caption="Preencha os dados básicos do seu produto."
    />

    <h3 className="text-xl font-bold mt-10 mb-4 text-slate-900 dark:text-white">
      Passo 3: Gatilhos de Identificação do Produto
    </h3>
    <p>
      Role a tela para baixo. É aqui que você define como o sistema vai <strong>identificar</strong> a intenção do cliente para iniciar o Funil deste produto.
    </p>

    {/* Alerta Vermelho - Regra Case Sensitive */}
    <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-600 p-5 rounded-r-lg my-6 shadow-sm">
      <p className="font-bold text-red-800 dark:text-red-300 mb-2 flex items-center gap-2">
        🚨 Regra Obrigatória: Maiúsculas e Minúsculas
      </p>
      <div className="text-sm text-red-700 dark:text-red-400 space-y-3">
        <p>
          O sistema de gatilhos faz diferenciação exata de letras (<em>Case Sensitive</em>). Portanto, você <strong>deve digitar as variações</strong> de como o cliente pode escrever.
        </p>
        <p>
          <strong>Palavras-chaves (separadas por vírgula):</strong> Insira palavras que façam referência direta ao seu produto.
        </p>
        <p className="font-mono bg-red-100/50 dark:bg-black/20 p-2 rounded">
          ✅ Exemplo correto: Super Facilita, super facilita, CRM, crm, bot, Bot
        </p>
        <p>
          Se o cliente digitar <em>"quero conhecer o super facilita"</em>, o sistema detecta o gatilho e aciona o funil inicial daquele produto.
        </p>
      </div>
    </div>

    <ul className="list-disc pl-6 space-y-3 mb-6">
      <li>
        <strong>Principais Benefícios:</strong> Liste rapidamente os diferenciais do produto (um por linha).
      </li>
    </ul>

    <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-lg border border-slate-200 dark:border-slate-700 my-6">
      <p className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
        E os preços, quebra de objeções e links adicionais?
      </p>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Não se preocupe em colocar tudo aqui. Preços, scripts de persuasão e instruções detalhadas para a IA serão configurados mais à frente, no <strong>Prompt Livre da IA</strong> e na tela de <strong>Funis de Vendas</strong>. O objetivo desta tela de produto é apenas a identificação!
      </p>
    </div>

    <TutorialMedia 
      type="image"
      src="/tutoriais/produto-passo3-palavras-chaves.webp" 
      alt="Vídeo preenchendo as palavras-chaves e os benefícios"
      caption="Lembre-se de colocar as variações maiúsculas e minúsculas nas palavras-chave!"
    />

    <h3 className="text-xl font-bold mt-10 mb-4 text-slate-900 dark:text-white">
      Pronto!
    </h3>
    <p>
      Após clicar em <strong>Salvar Produto</strong>, ele aparecerá como um card no seu Catálogo. Agora você já pode ir para o menu <strong>Funil de Vendas</strong>, criar suas automações e montar o Prompt inteligente da IA!
    </p>

  </div>
);