💻 ChatSaaS - Front-end (React + Vite + Tailwind)

Bem-vindo ao repositório do front-end do ChatSaaS! Este é o painel de controle visual onde você, seus clientes e atendentes irão gerenciar conversas, configurações e funis de venda.

Ele foi construído para ser rápido, responsivo e fácil de manter.

🛠 Tecnologias Usadas

React: A biblioteca principal para construir a interface.

Vite: A ferramenta que faz o React rodar super rápido (substituto do Create React App).

TypeScript: JavaScript com superpoderes (tipagem) para evitar erros.

Tailwind CSS: Framework de estilos para criar layouts bonitos sem escrever CSS puro.

React Router DOM: Gerencia a navegação entre páginas (sem recarregar a aba).

Socket.io Client: Conecta com o back-end para receber atualizações em tempo real (mensagens chegando).

Lucide React: Nossa biblioteca de ícones moderna e leve.

📂 Estrutura de Pastas (Onde as coisas moram)

Dentro da pasta src/, tudo está organizado por função:

📄 Páginas (src/pages/)

Aqui ficam as telas inteiras do sistema. Cada arquivo aqui representa uma rota (URL).

DashboardPage.tsx: A tela inicial com gráficos e estatísticas.

ChatPage.tsx: A tela principal de atendimento (lista de contatos + chat).

ContactsPage.tsx: O CRUD de contatos (tabela, filtros, edição).

ProductsPage.tsx: O CRUD de produtos (funis de venda).

SettingsPage.tsx: A tela de configuração de conexões (Tenants).

🧩 Componentes (src/components/)

Aqui ficam os pedaços reutilizáveis da interface.

Layout.tsx: A "casca" do site. Contém a barra lateral (menu) e o topo. Todas as páginas são renderizadas dentro dele.

ChatArea.tsx: A parte direita da tela de chat (balões de mensagem, input).

ContactList.tsx: A lista lateral de conversas.

ContactInfoPanel.tsx: O painel lateral com detalhes do cliente e tags.

ProfilePicture.tsx: Componente inteligente que mostra a foto ou as iniciais (fallback).

⚙️ Configuração e Tipos

App.tsx: O Roteador Principal. Define qual página aparece para qual URL.

main.tsx: O ponto de entrada do React.

socket.ts: A configuração única da conexão WebSocket.

types.ts: Define o formato dos dados (Interface AppContact, Message, etc.) para garantir que o front e o back falem a mesma língua.

index.css: Onde configuramos o Tailwind e fontes globais.

🚀 Como Rodar o Projeto

1. Instalação

Certifique-se de ter o Node.js instalado. Na pasta do front-end, rode:

npm install


2. Configuração do Ambiente

Crie um arquivo .env.development na raiz (se não existir) e aponte para o seu back-end:

VITE_BACKEND_API_URL=http://localhost:3000


3. Iniciar o Servidor de Desenvolvimento

npm run dev


O painel abrirá em http://localhost:5173.

🎓 Guia Rápido: "Como eu faço para..."

"...Criar uma nova página no menu?"

Crie o arquivo da página em src/pages/MinhaNovaPagina.tsx.

Vá em src/App.tsx e adicione uma nova rota:

{
  path: "/minha-rota",
  element: <MinhaNovaPagina />,
},


Vá em src/components/Layout.tsx e adicione o link na barra lateral:

<NavLink to="/minha-rota" icon="star" label="Minha Página" ... />


"...Mudar as cores ou fontes?"

Vá em tailwind.config.js. Lá definimos as cores primary, background-light, etc. Alterando lá, o site todo muda.

"...Entender como o Chat atualiza sozinho?"

Olhe o arquivo src/pages/ChatPage.tsx.

Lá dentro tem um useEffect que chama socket.on('newMessage', ...).

Sempre que o servidor manda um evento 'newMessage', essa função roda e atualiza o estado conversations.

"...Adicionar um novo ícone?"

Usamos a biblioteca lucide-react.

Importe o ícone no topo do arquivo: import { NovoIcone } from 'lucide-react';

Use-o como um componente: <NovoIcone size={20} />

Você pode ver todos os ícones disponíveis no site oficial da Lucide.

⚠️ Dicas Importantes

Mobile First: O layout usa classes como hidden md:flex. Isso significa "escondido no celular, visível no desktop". Sempre teste redimensionando a janela.

Dark Mode: Usamos a classe dark: do Tailwind. O estado do tema fica no Layout.tsx.

Datas: O backend manda datas como string. Sempre converta para new Date() antes de usar funções como .toLocaleTimeString().

Bom código! 🚀