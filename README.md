🌐 Frontend Web - Plataforma WhatsApp (React + Vite)

Este repositório contém o frontend web da plataforma de atendimento via WhatsApp, desenvolvido com React + Vite, responsável pela interface administrativa, atendimento humano, gerenciamento de contatos, mensagens, automações e integração em tempo real com o backend.

A aplicação consome uma API REST multi-tenant e utiliza WebSockets para atualizações em tempo real.

🧱 Arquitetura do Projeto

O projeto segue uma arquitetura moderna e organizada, focada em escalabilidade e manutenibilidade.

src/
├── components/        # Componentes reutilizáveis
├── pages/             # Páginas da aplicação
├── services/          # Comunicação com a API
├── contexts/          # Context API (estado global)
├── hooks/             # Hooks customizados
├── utils/             # Funções utilitárias
├── routes/            # Controle de rotas
├── styles/            # Estilos globais
├── App.tsx
└── main.tsx

🔐 Autenticação e Autorização
Funcionalidades

Login via JWT

Persistência do token no navegador

Proteção de rotas privadas

Logout automático

Contexto global de autenticação

Fluxo

Usuário faz login

Token JWT é salvo

Requisições passam pelo interceptor

Rotas privadas são liberadas

📇 Gestão de Contatos

Interface completa para gerenciamento de contatos do WhatsApp.

Funcionalidades

Listagem de contatos em tempo real

Visualização de histórico de mensagens

Atualização de dados do contato

Gerenciamento de tags

Identificação de contatos ativos

💬 Atendimento e Mensagens
Recursos

Interface de chat em tempo real

Envio de mensagens:

Texto

Imagem

Áudio

Documento

Marcação de mensagens como lidas

Diferenciação entre bot e humano

Status de entrega

A comunicação ocorre via:

API REST (persistência)

WebSocket (tempo real)

🤖 Integração com Chatbot (IA)

O frontend permite:

Visualizar respostas automáticas do bot

Alternar entre bot e atendimento humano

Acompanhar o fluxo de conversas geradas por IA

🔔 Notificações em Tempo Real

Utiliza WebSockets (Socket.IO) para:

Novas mensagens

Novos contatos

Atualizações de atendimento

Sincronização entre múltiplos usuários

🧠 Gerenciamento de Estado

O estado global é controlado via:

React Context API

Hooks customizados para:

Autenticação

Contatos

Mensagens

Socket

Isso garante:

Código limpo

Componentes desacoplados

Facilidade de manutenção

🌐 Comunicação com API

A camada de serviços centraliza toda comunicação com o backend.

Recursos

Axios com interceptors

Envio automático do token JWT

Tratamento de erros global

Organização por domínio

Exemplo:

services/
├── auth.service.ts
├── contact.service.ts
├── message.service.ts
└── bot.service.ts

🎨 Interface e Experiência do Usuário

Layout responsivo

Interface focada em produtividade

Componentização reutilizável

Separação entre UI e regra de negócio

🛠️ Tecnologias Utilizadas

React

Vite

TypeScript

Axios

React Router

Context API

Socket.IO Client

▶️ Executando o Projeto

Instalação:

npm install

npm run dev


🔗 Integração com Backend

Este frontend consome a API descrita em:

Autenticação JWT

Gestão de contatos

Envio e recebimento de mensagens

Bot com IA

WebSockets

📌 Características Técnicas

SPA moderna

Comunicação em tempo real

Multi-tenant

Preparado para escala

Integração Web + Mobile

👨 Autor

Alex Soares
Desenvolvedor Full Stack focado em aplicações Web modernas, integrações com WhatsApp e sistemas em tempo real.