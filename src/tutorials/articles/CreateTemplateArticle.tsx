
import { TutorialMedia } from '../../components/TutorialMedia';

export const CreateTemplateArticle = () => (
    <div className="space-y-6 text-slate-700 dark:text-slate-300">
        <p>
            Para iniciar uma conversa com um cliente fora da janela de 24 horas (ou seja, quando ele não interage com você há mais de um dia), o WhatsApp exige o uso de um <strong>Modelo de Mensagem (Template)</strong> pré-aprovado pela Meta.
        </p>
        <p>
            Veja abaixo como criar, configurar variáveis dinâmicas e aprovar seus modelos diretamente pelo painel do Super Facilita Chat.
        </p>

        <h3 className="text-xl font-bold mt-10 mb-4 text-slate-900 dark:text-white">
            Passo 1: Acesse a área de Modelos
        </h3>
        <p>
            No menu lateral esquerdo, navegue até a seção <strong>Gestão</strong> e clique em <strong>Modelos de Mensagem</strong>. Em seguida, clique no botão <strong>+ Novo Modelo</strong> no canto superior direito da tela.
        </p>

        <TutorialMedia
            type="gif-video"
            src="/tutoriais/template-passo1-novo-modelo.mp4"
            alt="Print mostrando o botão Novo Modelo no canto superior direito"
            caption="Acesse o menu Modelos de Mensagem e clique em + Novo Modelo."
        />

        <h3 className="text-xl font-bold mt-10 mb-4 text-slate-900 dark:text-white">
            Passo 2: Configurações Básicas
        </h3>
        <p>Na janela de criação, preencha os dados principais do seu template:</p>
        <ul className="list-disc pl-6 space-y-3 mb-4">
            <li>
                <strong>Nome do Modelo:</strong> Escolha um nome claro e use apenas letras minúsculas e underlines (ex: <code>lembrete_clinica_sorriso</code>). Não use espaços ou caracteres especiais.
            </li>
            <li>
                <strong>Categoria:</strong> Escolha entre <strong>Marketing</strong> (promoções, ofertas) ou <strong>Utilidade</strong> (lembretes de consulta, atualizações de pedido, boletos).
            </li>
            <li>
                <strong>Cabeçalho (Opcional):</strong> Você pode adicionar um título em texto para dar destaque à mensagem antes de iniciar o conteúdo principal.
                <div className="mt-2 text-sm bg-slate-100 dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                    🚀 <strong>Novidade chegando:</strong> O suporte para envio automatizado de Mídias (Imagens, Vídeos e PDFs) junto com os Templates será liberado muito em breve! Por enquanto, você já pode enviar todos esses arquivos livremente no atendimento manual através do menu <strong>Conversas</strong> ou no disparo manual sem template aprovado no menu <strong>Disparo em Massa</strong> (dentro da janela de 24h).
                </div>
            </li>
        </ul>

        <h3 className="text-xl font-bold mt-10 mb-4 text-slate-900 dark:text-white">
            Passo 3: Escrevendo o Corpo da Mensagem e Variáveis
        </h3>
        <p>
            É aqui que você digita o texto que o cliente vai receber. Para personalizar a mensagem para cada lead (como citar o nome dele ou a data do agendamento), utilizamos as <strong>Variáveis Dinâmicas</strong>.
        </p>

        <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-600 p-4 rounded-r-lg my-6">
            <p className="font-semibold text-blue-800 dark:text-blue-300 mb-2">💡 Como usar as Variáveis Dinâmicas?</p>
            <p className="text-sm text-blue-700 dark:text-blue-400">
                As variáveis são representadas por números entre chaves duplas: <code>{"{{1}}"}</code>, <code>{"{{2}}"}</code>, etc. Durante o disparo em massa ou automação, o sistema trocará essas chaves pelos dados reais do cliente.
            </p>

            <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-600 p-4 rounded-r-lg mt-6">
                <p className="font-semibold text-red-800 dark:text-red-300 mb-2 flex items-center gap-2">
                    ⚠️ Regras das Variáveis
                </p>
                <ul className="list-disc pl-5 space-y-2 text-sm text-red-700 dark:text-red-400">
                    <li>
                        A variável <code className="bg-red-100 dark:bg-red-900/50 px-1 rounded">{"{{1}}"}</code> é fixa no sistema e <strong>sempre vai representar o nome do cliente</strong>. Não a utilize para outros dados.
                    </li>
                    <li>
                        As demais variáveis (<code className="bg-red-100 dark:bg-red-900/50 px-1 rounded">{"{{2}}"}</code>, <code className="bg-red-100 dark:bg-red-900/50 px-1 rounded">{"{{3}}"}</code>, etc.) são livres. Elas podem ser preenchidas automaticamente pelo seu funil ou digitadas manualmente por você na hora de configurar o disparo em massa (ex: a data na variável 2 e o horário na variável 3).
                    </li>
                </ul>
            </div>

            <p className="text-sm font-mono bg-white/50 dark:bg-black/20 p-3 rounded mt-3 text-slate-800 dark:text-slate-300">
                <strong>Exemplo digitado:</strong> Olá {"{{1}}"}, passamos para lembrar de sua consulta amanhã, dia {"{{2}}"}, às {"{{3}}"}.<br /><br />
                <strong>Como o cliente recebe:</strong> Olá João, passamos para lembrar de sua consulta amanhã, dia 15/10, às 14:00.
            </p>
        </div>



        <TutorialMedia
            type="gif-video"
            src="/tutoriais/template-passo2-corpo-variaveis.mp4"
            alt="Print do campo de texto mostrando o uso das variáveis entre chaves"
            caption="O painel mostra um preview à direita de como a mensagem ficará no celular do cliente."
        />

        <h3 className="text-xl font-bold mt-10 mb-4 text-slate-900 dark:text-white">
            Passo 4: Botões Interativos (Quick Replies)
        </h3>
        <p>
            Para aumentar a taxa de resposta, adicione botões. Você pode escolher:
        </p>
        <ul className="list-disc pl-6 space-y-2 mb-4">
            <li><strong>Resposta Rápida (Recomendado):</strong> Botões simples como "Confirmar" ou "Cancelar". Quando o cliente clica, a IA do painel assume o atendimento.</li>
            <li><strong>Link / URL:</strong> Um botão que direciona o cliente para o seu site ou página de vendas.</li>
        </ul>

        <TutorialMedia
            type="gif-video"
            src="/tutoriais/template-passo4-botoes.mp4"
            alt="Print adicionando botões de resposta rápida Confirmar e Cancelar"
            caption="Você pode adicionar até 3 botões de resposta rápida por template."
        />

        <h3 className="text-xl font-bold mt-10 mb-4 text-slate-900 dark:text-white">
            Passo 5: Salvar e Enviar para a Meta
        </h3>
        <ol className="list-decimal pl-6 space-y-4">
            <li>
                Após preencher tudo, clique em <strong>Criar e Salvar</strong>. Neste momento, o modelo foi salvo no sistema, mas o status dele estará como <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-300">Rascunho</span>.
            </li>
            <li>
                Para que ele possa ser usado, clique no botão <strong>Enviar</strong>. Isso mandará o seu template para a API oficial do WhatsApp para revisão. O status mudará para <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">Pendente / Em Análise</span>.
            </li>
            <li>
                <strong>Aguarde a aprovação:</strong> A Meta costuma aprovar modelos comuns em poucos minutos. No entanto, o prazo oficial da Meta é de <strong>até 24 horas</strong> (especialmente para o seu primeiro template criado, que passa por uma revisão mais rigorosa).
            </li>
            <li>
                Para verificar se o seu modelo já foi aprovado e está pronto para uso, clique no botão de <strong>Sincronizar</strong> (ícone de setas circulares) ao lado do status.
            </li>
        </ol>

        <TutorialMedia
            type="gif-video"
            src="/tutoriais/template-passo5-aprovar-sincronizar.mp4"
            alt="Print mostrando a sequência de Salvar, Enviar e Sincronizar status"
            caption="Para saber o status real do seu modelo, clique em Sincronizar. "
        />

        <TutorialMedia
            type="image"
            src="/tutoriais/template_passo_6_aprovado.webp"
            alt="Print mostrando a sequência de Salvar, Enviar e Sincronizar status"
            caption="Qaundo o status mudar para Aprovado (verde), seu modelo estará pronto para ser usado em disparos e automações!"
        />
    </div>
);