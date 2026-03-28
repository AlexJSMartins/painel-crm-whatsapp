// src/tutorials/articles/ConnectMetaArticle.tsx

import { TutorialMedia } from "../../components/TutorialMedia";

export const ConnectMetaArticle = () => (
  <div className="space-y-6 text-slate-700 dark:text-slate-300">
    <p>
      Conectar seu número oficial da API do WhatsApp é o primeiro passo para começar a usar o Super Facilita Chat. Siga o passo a passo abaixo.
    </p>

    {/* Exemplo 1: Embutindo um vídeo do YouTube do seu canal */}
    <TutorialMedia 
      type="youtube"
      src="SEU_CODIGO_DO_VIDEO_AQUI" // Ex: dQw4w9WgXcQ
      alt="Vídeo tutorial completo de configuração da Meta"
      caption="Assista ao vídeo passo a passo ou siga o texto abaixo."
    />

    <h3 className="text-xl font-bold mt-8 mb-4">Passo 1: Acesse o Painel de Desenvolvedores</h3>
    <p>
      Faça login no seu painel do Facebook Developers e selecione o aplicativo criado para o seu negócio.
    </p>

    {/* Exemplo 2: Usando um Print otimizado em WebP (que você salvou na pasta public/tutoriais/) */}
    <TutorialMedia 
      type="image"
      src="/tutoriais/passo1-painel-meta.webp" 
      alt="Print da tela inicial do Facebook Developers"
      caption="Clique no aplicativo do seu negócio conforme a imagem."
    />

    <h3 className="text-xl font-bold mt-8 mb-4">Passo 2: Copie as Credenciais</h3>
    <p>
      Vá até a seção WhatsApp &gt; Configuração da API. Copie o ID do Telefone e o WABA ID.
    </p>

    {/* Exemplo 3: Usando um "GIF" (que na verdade é um mp4 super leve) */}
    <TutorialMedia 
      type="gif-video"
      src="/tutoriais/copiando-credenciais.mp4" 
      alt="Animação mostrando onde copiar as credenciais"
      caption="Copie os dois códigos circulados em vermelho."
    />
  </div>
);