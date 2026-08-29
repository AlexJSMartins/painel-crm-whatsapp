
import { TutorialMedia } from '../../components/TutorialMedia';

export const BulkMessageArticle = () => (
  <div className="space-y-6 text-slate-700 dark:text-slate-300">
    <p>
      O módulo de <strong>Disparos em Massa</strong> permite que você envie campanhas, avisos ou promoções para centenas de contatos com apenas um clique. 
      E o melhor: você pode acompanhar o sucesso da entrega em tempo real!
    </p>

    <h3 className="text-2xl font-bold mt-10 mb-4 text-slate-900 dark:text-white border-b pb-2 border-slate-200 dark:border-slate-700">
      Passo 1: Criando a sua Lista de Contatos
    </h3>
    <p>
      Antes de disparar, você precisa dizer ao sistema para <em>quem</em> a mensagem será enviada. Você tem duas opções no topo da tela:
    </p>

    <ul className="space-y-4 mb-6">
      <li className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
        <strong className="text-slate-900 dark:text-white block mb-1">Opção A: Importar Planilha (Recomendado para novos leads)</strong>
        Clique no botão <strong>Importar Planilha</strong>. Escolha um nome para sua lista (ex: "Leads Black Friday") e arraste o seu arquivo Excel (<code>.xlsx</code>) ou <code>.csv</code>. O sistema vai extrair os números automaticamente.
      </li>
      <li className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
        <strong className="text-slate-900 dark:text-white block mb-1">Opção B: Selecionar Contatos (Manualmente)</strong>
        Clique em <strong>Selecionar Contatos</strong> se quiser criar uma lista usando clientes que já estão salvos no seu painel. Você pode pesquisar pelo nome e ir marcando as caixinhas um a um.
      </li>
    </ul>

    <TutorialMedia 
      type="gif-video"
      src="/tutoriais/disparo-passo1-listas.mp4" 
      alt="Print mostrando os botões de Importar Planilha e Selecionar Contatos"
      caption="As listas criadas ficam salvas na parte inferior da tela para envios futuros."
    />

    <h3 className="text-2xl font-bold mt-10 mb-4 text-slate-900 dark:text-white border-b pb-2 border-slate-200 dark:border-slate-700">
      Passo 2: Configurando a Mensagem e a Regra da Meta
    </h3>
    <p>
      Aqui está o segredo para ter sucesso nas campanhas e evitar banimentos. Escolha a sua lista no primeiro campo e defina como a mensagem será enviada:
    </p>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
      <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800/50 p-5 rounded-xl">
        <h4 className="font-bold text-green-800 dark:text-green-300 mb-2">✅ Usar Modelo Pronto (Templates)</h4>
        <p className="text-sm text-green-700 dark:text-green-400">
          Selecione um template que já foi <strong>aprovado pela Meta</strong>. Essa é a forma 100% segura e garantida de envio, especialmente para clientes que não falam com você há mais de 24 horas.
        </p>
      </div>

      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 p-5 rounded-xl">
        <h4 className="font-bold text-red-800 dark:text-red-300 mb-2">⚠️ Texto Livre (Sem Modelo)</h4>
        <p className="text-sm text-red-700 dark:text-red-400">
          Você pode digitar o texto na hora e até anexar imagens/vídeos. <strong>PORÉM:</strong> Se o cliente estiver com a janela de 24h fechada, a Meta <strong>vai bloquear a entrega</strong> dessa mensagem. Use apenas para clientes aquecidos!
        </p>
      </div>
    </div>

    <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-lg border border-slate-200 dark:border-slate-700 mb-6">
      <p className="font-bold text-slate-800 dark:text-slate-200 mb-1">🖼️ Como enviar mídias de forma segura em disparos frios?</p>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Para enviar panfletos ou vídeos para listas frias com 100% de garantia de entrega, crie um <strong>Template com Cabeçalho de Mídia</strong>. Como o nosso painel ainda foca em templates de texto, você pode criar o seu template com imagem diretamente no seu Gerenciador da Meta (Business Manager). Ele aparecerá aprovado aqui no painel normalmente!
      </p>
    </div>

    <TutorialMedia 
      type="gif-video"
      src="/tutoriais/disparo-passo2-config.mp4" 
      alt="Print da configuração do disparo, selecionando a lista e o template"
      caption="O painel exibe um preview real de como a mensagem ficará no celular do cliente, incluindo os botões."
    />

    <h3 className="text-2xl font-bold mt-10 mb-4 text-slate-900 dark:text-white border-b pb-2 border-slate-200 dark:border-slate-700">
      Passo 3: Acompanhamento em Tempo Real
    </h3>
    <p>
      Ao clicar em <strong>Confirmar e Disparar</strong>, a mágica acontece. Uma janela aparecerá no centro da tela mostrando o progresso exato da sua campanha.
    </p>
    <ul className="list-disc pl-6 space-y-2 mb-6">
      <li><strong>Entregues (Verde):</strong> A mensagem foi processada com sucesso pela API.</li>
      <li><strong>Falhas (Vermelho):</strong> Geralmente ocorre quando o número de destino não possui WhatsApp ou quando você tentou enviar "Texto Livre" fora da janela de 24 horas (barrado pela Meta).</li>
    </ul>

    <TutorialMedia 
      type="image"
      src="/tutoriais/disparo-passo3-progresso.webp" 
      alt="Vídeo mostrando a barra de progresso enchendo e o contador de entregues"
      caption="Você pode clicar em Minimizar e continuar usando o painel. O disparo continua em segundo plano!"
    />

    <p className="mt-8 font-medium">
      Pronto! Agora você sabe como atingir toda a sua base de clientes com poucos cliques e de forma profissional.
    </p>

  </div>
);