<div align="center">

# ⚡ Super Facilita Chat — Front-end Web

**Plataforma SaaS de Automação para WhatsApp com API Oficial da Meta e Inteligência Artificial (Google Gemini)**

![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-Build-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-UI-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4.8-010101?style=for-the-badge&logo=socketdotio&logoColor=white)
![Meta Cloud API](https://img.shields.io/badge/Meta_Cloud_API-Oficial-0668E1?style=for-the-badge&logo=meta&logoColor=white)

<br />

[Sobre](#-sobre-o-projeto) •
[Arquitetura Visual](#-arquitetura-visual-e-fluxo-de-navegação) •
[Identidade Visual](#-identidade-visual-e-design-system) •
[Telas](#-detalhamento-visual-das-telas) •
[Rotas](#-mapa-de-rotas-e-controle-de-acesso) •
[Stack](#-stack-tecnológica) •
[Instalação](#-como-rodar-localmente) •
[Autor](#-autor)

</div>

---

## 🚀 Sobre o Projeto

O **Super Facilita Chat** é a interface web de uma plataforma SaaS multitenant voltada para atendimento automatizado, vendas e campanhas ativas no WhatsApp, operando 100% sobre a **API Oficial da Meta (WhatsApp Cloud API)** com suporte à **Inteligência Artificial (Google Gemini)**.

A aplicação foi arquitetada com foco em **clareza visual**, **baixa curva de aprendizado** e **alta performance**:

- **Code Splitting nativo (`React.lazy` + `Suspense`):** A Landing Page e o fluxo de autenticação carregam instantaneamente, enquanto os módulos operacionais pesados são carregados sob demanda.
- **Tema Adaptável (Light & Dark Mode):** Alternância instantânea persistida em `localStorage`, com tokens semânticos (`bg-page`, `bg-surface`, `border-border`, `text-text-primary`, `saas-primary`) e preview fiel do WhatsApp (`#e5ddd5` no claro e `#0b141a` / `#202c33` no escuro).
- **Tempo Real sem Reload:** Sincronização instantânea de mensagens, tiques de leitura e aprovação de templates via **Socket.IO** + notificações push via **Firebase Cloud Messaging (FCM)**.
- **Compliance Visual da Meta:** Alertas contextuais de janela de atendimento de 24 horas, validação de templates oficiais e bloqueio inteligente por status de assinatura.

---

## 🧭 Arquitetura Visual e Fluxo de Navegação

```mermaid
flowchart TD
    Visitante["🌐 Visitante"]

    subgraph Publico["🌍 Area Publica e Conversao"]
        Landing["🏠 Landing Page — /"]
        Ajuda["📚 Central de Ajuda SEO — /help"]
        Checkout["💳 Checkout SaaS — /checkout"]
        Auth["🔐 Login e Senha — /login"]
    end

    Guard{"🛡️ PrivateRoute + AgreementGuard"}
    Termos["📄 Aceite de Termos e Privacidade"]
    Layout["🧩 Layout Principal · Sidebar · TopNavBar · Light/Dark"]

    subgraph Operacao["⚡ Atendimento e CRM"]
        Dashboard["📊 Dashboard — /dashboard"]
        Chat["💬 Chat em Tempo Real — /chat"]
        Contatos["👥 Contatos CRM — /contacts"]
    end

    subgraph Automacao["🤖 Campanhas e Automacao"]
        Campanhas["📣 Disparo em Massa — /bulk-message"]
        Templates["📄 Modelos Meta — /templates"]
        Produtos["📦 Produtos — /products"]
        Funis["🔀 Funis de Vendas — /funnels"]
    end

    subgraph Gestao["⚙️ Conta e Administracao"]
        Config["⚙️ Configuracoes e Bots — /settings"]
        Perfil["👤 Perfil e Senha — /profile"]
        Admin["🛡️ Super Admin — /super-admin-plans"]
    end

    Visitante --> Landing
    Visitante --> Ajuda
    Visitante --> Checkout
    Landing --> Auth
    Auth -->|Autenticacao JWT| Guard
    Guard -->|Termos Pendentes| Termos
    Guard -->|Autorizado| Layout
    Layout --> Operacao
    Layout --> Automacao
    Layout --> Gestao
```

---

## 🎨 Identidade Visual e Design System

A interface utiliza uma paleta moderna baseada em **Slate + Indigo/Sky Blue** (`src/theme/colors.js`), combinando contraste limpo para longas jornadas de atendimento com feedback cromático imediato:

| Token | Cor | Aplicação na Interface |
| :--- | :---: | :--- |
| **Brand Primary** | `#6366F1` | Ações principais, botões primários e foco no Dark Mode |
| **Brand Secondary** | `#0EA5E9` | Destaques interativos e foco no Light Mode |
| **Success** | `#10B981` | Status `APPROVED`, bot ativo e confirmações |
| **Warning** | `#F59E0B` | Status `PENDING` / `PAUSED` e aviso de janela de 24h |
| **Danger** | `#EF4444` | Status `REJECTED`, falhas de envio e bloqueio de assinatura |
| **Sidebar / Header** | `#0F172A` | Estrutura lateral fixa em tom escuro de alto contraste |
| **Fundo Light** | `#F1F5F9` | Plano de fundo suave com cards elevados em `#FFFFFF` |

---

## 🖥️ Detalhamento Visual das Telas

### 1. Experiência Pública, Conversão e Onboarding

#### 🌐 Landing Page (`/`)
- Estética *dark* moderna (`#090d1a`) com gradientes vibrantes e tipografia de alto contraste.
- Selo de confiança **API Oficial Meta • Sem Risco de Bloqueio**, cards de diferenciais (incluindo IA que entende e transcreve áudios), grade dinâmica de planos consumidos da API e botão flutuante de WhatsApp.

#### 💳 Checkout SaaS (`/checkout`)
- **Layout em 2 colunas:** Barra lateral escura fixa (`sticky`) com resumo do plano contratado, benefícios e total a pagar; à direita, formulário dividido em etapas (**1. Crie sua Conta** e **2. Forma de Pagamento**).
- Seleção visual interativa entre **Cartão de Crédito**, **PIX** e **Boleto** (integração Asaas), exibindo campos dinâmicos de cartão e endereço de cobrança apenas quando necessário.

#### 🔐 Fluxo de Autenticação (`/login`, `/forgot-password`, `/reset-password`)
- Telas centralizadas e responsivas para autenticação JWT, solicitação de recuperação e redefinição de senha via e-mail.
- **`AgreementGuard`:** Camada visual de proteção que verifica automaticamente o aceite da **Política de Privacidade** (`/privacy-policy`) e dos **Termos de Uso** (`/terms-of-use`) antes de liberar o painel.

#### 📚 Central de Ajuda (`/help` e `/help/:articleId`)
- Base de conhecimento pública otimizada para SEO com `react-helmet-async`.
- Artigos estruturados em `src/tutorials/articles/` (como conexão oficial com a Meta e verificação de conta) com suporte a mídia explicativa (`TutorialMedia`).

---

### 2. Shell Global da Aplicação (`Layout`)

Todas as telas privadas compartilham uma estrutura responsiva consistente:
- **Sidebar Retrátil:** Menu lateral colapsável no desktop e gaveta deslizante (*drawer*) no mobile, com destaque visual na rota ativa e barra de rolagem oculta (`.no-scrollbar`).
- **TopNavBar:** Saudação ao usuário, menu suspenso de perfil com fechamento automático ao clicar fora e alternador rápido entre **Modo Claro** e **Modo Escuro**.
- **Feedback Global:** Notificações *Toast* unificadas (`Toaster`) para confirmações, alertas e erros de rede.

---

### 3. Atendimento em Tempo Real e Dashboard

#### 📊 Dashboard (`/dashboard`)
Visão panorâmica da operação com indicadores consolidados de atendimentos, base de leads e desempenho dos assistentes conectados.

#### 💬 Chat em Tempo Real (`/chat`)
O núcleo operacional da plataforma, organizado em **3 colunas responsivas** no desktop e navegação por camadas no mobile:

```text
┌──────────────────────┬──────────────────────────────────────────┬───────────────────────┐
│  LISTA DE CONVERSAS  │            ÁREA DE CONVERSA              │  DETALHES DO CONTATO  │
│  ──────────────────  │  [Avatar] Nome  •  ● Bot Ativo  [Pausar] │  ───────────────────  │
│  [Filtro por Bot ▾]  │  ──────────────────────────────────────  │  Dados Cadastrais     │
│  [🔍 Buscar lead...] │  ┌─────────────────────────┐             │  Telefone / Origem    │
│                      │  │ Mensagem do cliente     │             │                       │
│  ● João Silva  14:32 │  └─────────────────────────┘             │  Tags & Segmentação   │
│    Olá, quero saber… │         ⚡ Automação: Funil iniciado     │  [+ Nova Tag]         │
│                      │                 ┌──────────────────────┐ │                       │
│  ○ Maria Costa 14:10 │                 │ Resposta do Bot  ✓✓  │ │  Histórico & Contexto │
│    Comprovante PIX   │                 └──────────────────────┘ │                       │
│                      │  ──────────────────────────────────────  │                       │
│                      │  [📎] [Digite uma mensagem...] [🎤] [➤]  │                       │
└──────────────────────┴──────────────────────────────────────────┴───────────────────────┘
```

| Recurso Visual | Comportamento na Interface |
| :--- | :--- |
| **Seletor Multi-Bot** | Filtra instantaneamente entre `Todas as Conversas` ou um número/tenant específico. |
| **Status do Atendimento** | Indicador pulsante alternando entre **Bot Ativo (IA)** e **Atendimento Humano**, com botão de 1 clique para assumir ou devolver a conversa. |
| **Tiques de Entrega Meta** | Ícones sincronizados via WebSocket: `✓` enviado, `✓✓` entregue, `✓✓` azul lido e `⚠️` falha no envio. |
| **Balões Inteligentes** | Suporte nativo a texto, imagem, áudio, vídeo, documento e cards destacados para **Modelos Enviados**, com quebra automática (`break-words` / `break-all`) para códigos PIX Copia e Cola e URLs longas sem gerar scroll horizontal. |
| **Eventos do Sistema** | Pílulas centrais discretas (`⚡ Automação: ...`) marcando ações internas sem poluir os balões de conversa. |
| **Mídia e Voz** | Upload de anexos + gravador de áudio nativo com cronômetro e pré-escuta antes do envio. |
| **Painel Lateral (`ContactInfoPanel`)** | Coluna retrátil à direita com informações cadastrais, etiquetas e contexto do lead. |

> [!IMPORTANT]
> **Blindagem Visual no Campo de Envio:**
> - **Janela de 24h Encerrada:** Exibe um card de alerta âmbar bloqueando texto livre e abrindo o **Seletor de Templates Aprovados** (com preenchimento dinâmico de variáveis `{{1}}`, `{{2}}`), além de opção de desbloqueio manual com aviso de risco.
> - **Assinatura Pendente/Inativa:** Exibe banner vermelho contextual impedindo disparos e direcionando para regularização imediata.

---

### 4. CRM, Campanhas e Automação Comercial

#### 👥 Gestão de Contatos (`/contacts`)
CRM visual para busca, filtragem por tags/listas, criação manual, edição e exclusão de contatos, com atalho de 1 clique para abrir a conversa diretamente em `/chat`.

#### 📣 Disparo em Massa / Campanhas (`/bulk-message`)
Fluxo guiado com **Preview Mobile em Tempo Real** (mockup de smartphone fixo à direita simulando o cabeçalho verde `#075E54` e o papel de parede clássico do WhatsApp):
- **Segmentação de público:** Seleção por listas/tags salvas ou importação de planilhas **Excel/CSV** (`.xlsx` / `.csv` via **SheetJS**) com barra de progresso.
- **Conteúdo rico:** Seleção de templates aprovados, mapeamento dinâmico de variáveis, envio de mídia no cabeçalho (**Imagem, Vídeo ou Documento**) e botões interativos.

#### 📄 Modelos de Mensagem (`/templates`)
Central completa de criação, submissão e sincronização de templates oficiais com a Meta:
- **Grid responsivo (1 a 4 colunas):** Cards com preview fiel ao balão do WhatsApp (cabeçalho, corpo, rodapé e botões) e selos coloridos de status (`Aprovado`, `Análise`, `Rejeitado`, `Pausado` e `Rascunho`).
- **Modal de Criação com Mockup de Celular:** Configuração de cabeçalho, corpo com variáveis `{{1}}`, rodapé e até **3 botões de ação** (*Resposta Rápida*, *Link/URL* e *Telefone*), acompanhados por preview instantâneo no smartphone.
- **Atualização em Tempo Real:** Escuta o evento `template:update` via Socket.IO e exibe um toast verde automático no instante em que a Meta aprova o modelo.
- **Galeria de Modelos Prontos (`TemplateExamples`):** Exemplos pré-estruturados aplicáveis com 1 clique.

#### 📦 Produtos (`/products`) e 🔀 Funis de Vendas (`/funnels`)
- **Produtos:** Cadastro do catálogo com **palavras-chave gatilho** que acionam automaticamente o fluxo comercial.
- **Funis em Linha do Tempo (Timeline):** Etapas numeradas conectadas por uma linha vertical com cards em seta lateral e ícones codificados por cor para cada mídia (**Texto** azul, **Imagem** roxo, **Áudio** verde, **Vídeo** vermelho e **Documento** laranja), além de gerenciamento de **Gatilhos Rápidos** (FAQ instantâneo).

---

### 5. Configurações, Conta e Super Admin

| Tela | Rota | Principais Recursos Visuais |
| :--- | :--- | :--- |
| **Configurações** | `/settings` | Gestão de Bots/Tenants (empresa, assistente, chave Google Gemini, prompt personalizado, webhook), gerenciamento de **Sessões Oficiais do WhatsApp** (conectar, renomear, desconectar) e token para **Impressão Térmica**. |
| **Perfil e Segurança** | `/profile` · `/change-password` | Edição de dados cadastrais da conta autenticada e alteração segura de senha. |
| **Painel Super Admin** | `/super-admin-plans` | Console administrativo global do SaaS: CRUD de planos, gestão de clientes, adição de dias de acesso, alteração de status de assinatura e regeneração de chaves de API. |

---

## 🗺️ Mapa de Rotas e Controle de Acesso

| Rota | Componente | Proteção / Acesso | Carregamento |
| :--- | :--- | :--- | :---: |
| `/` | `LandingPage` | `PublicOnlyRoute` | Estático |
| `/login` | `LoginPage` | `PublicOnlyRoute` | Estático |
| `/forgot-password` | `ForgotPasswordPage` | `PublicOnlyRoute` | Estático |
| `/reset-password` | `ResetPasswordPage` | `PublicOnlyRoute` | Estático |
| `/help`, `/help/:articleId` | `HelpCenterPage` | Público (SEO) | Lazy |
| `/checkout` | `CheckoutForm` | Público | Lazy |
| `/privacy-policy` | `PrivacyPolicyPage` | Público (acessível logado) | Estático |
| `/terms-of-use` | `TermsOfUse` | Público (acessível logado) | Estático |
| `/super-admin-plans` | `AdminPage` | Restrito a Super Admin | Lazy |
| `/dashboard` | `DashboardPage` | `PrivateRoute` + `AgreementGuard` | Lazy |
| `/chat` | `ChatPage` | `PrivateRoute` + `AgreementGuard` | Lazy |
| `/contacts` | `ContactsPage` | `PrivateRoute` + `AgreementGuard` | Lazy |
| `/bulk-message` | `BulkMessagePage` | `PrivateRoute` + `AgreementGuard` | Lazy |
| `/templates` | `TemplatesPage` | `PrivateRoute` + `AgreementGuard` | Lazy |
| `/products` | `ProductsPage` | `PrivateRoute` + `AgreementGuard` | Lazy |
| `/funnels` | `FunnelsPage` | `PrivateRoute` + `AgreementGuard` | Lazy |
| `/settings` | `SettingsPage` | `PrivateRoute` + `AgreementGuard` | Lazy |
| `/profile` | `ProfilePage` | `PrivateRoute` + `AgreementGuard` | Lazy |
| `/change-password` | `ChangePasswordPage` | `PrivateRoute` + `AgreementGuard` | Lazy |
| `/visual-builder` *(Roadmap)* | `TypebotBuilderPage` | `PrivateRoute` *(comentada no `App.tsx`)* | Lazy |

---

## 🛠️ Stack Tecnológica

| Camada | Tecnologias Utilizadas |
| :--- | :--- |
| **Core e Build** | React `19.2`, TypeScript `5.9`, Vite |
| **Roteamento** | React Router DOM (com `React.lazy` e `Suspense`) |
| **Estilização e Ícones** | Tailwind CSS, `clsx`, Lucide React `0.554`, React Feather |
| **HTTP e Tempo Real** | Axios `1.13` (interceptors JWT + tratamento `401`), Socket.IO Client `4.8` |
| **Notificações Push** | Firebase `12.6` (Firebase Cloud Messaging) |
| **Planilhas e Dados** | SheetJS (`xlsx` `0.18.5`) |
| **SEO e Metadados** | `react-helmet-async` `3.0` |

---

## 📁 Estrutura de Pastas

```text
src/
├── auth/                  # AuthContext, PrivateRoute e PublicOnlyRoute
├── components/            # Layout, ChatArea, ContactList, ContactInfoPanel, TemplateExamples, AgreementGuard
├── pages/                 # Telas principais (Dashboard, Chat, Funnels, Products, BulkMessage, Checkout, Settings)
│   └── admin/             # AdminPage (gestão de planos e clientes SaaS)
├── services/              # Instância Axios configurada com interceptors (api.ts)
├── theme/                 # Paleta e tokens da marca (colors.js)
├── tutorials/             # Artigos estruturados da Central de Ajuda
│   └── articles/          # Ex.: ConnectMetaArticle.tsx, MetaVerificationArticle.tsx
├── types/                 # Tipagens TypeScript compartilhadas
├── ui/                    # Componentes base de interface e notificações (Toaster)
├── firebase.ts            # Configuração local do Firebase Web SDK (ignorado no Git)
├── socket.ts              # Cliente Socket.IO com autenticação dinâmica
└── App.tsx                # Definição de rotas, guards e code splitting
```

---

## ⚙️ Como Rodar Localmente

### Pré-requisitos
- **Node.js** `20+` (recomendado LTS)
- **npm**, **pnpm** ou **yarn**
- API Back-end do **Super Facilita Chat** em execução

### Passo a passo

1. **Clone o repositório**
   ```bash
   git clone https://github.com/seu-usuario/super-facilita-chat-frontend.git
   cd super-facilita-chat-frontend
   ```

2. **Instale as dependências**
   ```bash
   npm install
   ```

3. **Configure as variáveis de ambiente**
   Crie um arquivo `.env` na raiz do projeto:
   ```env
   # URL base da API REST
   VITE_BACKEND_API_URL="http://localhost:3000"

   # URL do servidor WebSocket (Socket.IO)
   VITE_SOCKET_URL="http://localhost:3000"

   # URL base para exibição de mídias (imagens, áudios, vídeos, PDFs)
   VITE_MEDIA_BASE_URL="http://localhost:3000/uploads"

   # (Opcional / Roadmap) URL do construtor visual
   # VITE_TYPEBOT_BUILDER_URL="http://localhost:8080"
   ```

4. **Configure o Firebase local**
   Crie o arquivo `src/firebase.ts` com as credenciais do seu projeto Firebase (arquivo mantido fora do versionamento por segurança no `.gitignore`).

5. **Execute em modo de desenvolvimento**
   ```bash
   npm run dev
   ```

### 📜 Scripts Disponíveis

```bash
npm run dev       # Servidor de desenvolvimento Vite com HMR
npm run build     # Build otimizado de produção (pasta dist/)
npm run preview   # Preview local do build gerado
```

---

## 🚀 Deploy em Produção

Gere os arquivos estáticos com `npm run build`. Como a aplicação é uma **SPA (Single Page Application)**, configure o servidor web (ex.: **Nginx**) com fallback para `index.html`:

```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

---

## 👨‍💻 Autor

Desenvolvido por **Alex Soares**

[![Email](https://img.shields.io/badge/E--mail-alexsoares848%40gmail.com-EA4335?style=for-the-badge&logo=gmail&logoColor=white)](mailto:alexsoares848@gmail.com)
[![WhatsApp](https://img.shields.io/badge/Telefone_%2F_WhatsApp-%2B55_(17)_99109--3927-25D366?style=for-the-badge&logo=whatsapp&logoColor=white)](https://wa.me/5517991093927)
[![Site](https://img.shields.io/badge/Site-alexsoares.tech-0A66C2?style=for-the-badge&logo=googlechrome&logoColor=white)](https://alexsoares.tech)
[![Site](https://img.shields.io/badge/Site-superfacilitachat.com-0A66C2?style=for-the-badge&logo=googlechrome&logoColor=orange)](https://superfacilitachat.com)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Perfil-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://linkedin.com/in/alexjsmartins)

| Canal | Contato |
| :--- | :--- |
| **🌐 Site** | `https://superfacilitachat.com` |
| **📧 E-mail** | `alexsoares848@gmail.com` |
| **📱 Telefone / WhatsApp** | `+55 (17) 99109-3927` |
| **🌐 Site** | `https://alexsoares.tech` |
| **💼 LinkedIn** | `https://linkedin.com/in/alexjsmartins` |

---

## 📄 Licença

Projeto proprietário — **Super Facilita Chat**. Todos os direitos reservados.