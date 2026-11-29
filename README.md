<div align="center">

# ⚡ Super Facilita Chat — Front-end Web

**Plataforma SaaS de Automação para WhatsApp com API Oficial da Meta e Inteligência Artificial (Google Gemini)**

[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-SPA-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-UI-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-4.8-010101?style=for-the-badge&logo=socketdotio&logoColor=white)](https://socket.io/)
[![Firebase](https://img.shields.io/badge/Firebase-12.6-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Meta Cloud API](https://img.shields.io/badge/Meta_Cloud_API-Oficial-0668E1?style=for-the-badge&logo=meta&logoColor=white)](https://developers.facebook.com/docs/whatsapp/cloud-api)

<br />

[Sobre](#-sobre-o-projeto) •
[Arquitetura Visual](#-arquitetura-visual-e-fluxo-de-navegação) •
[Detalhamento das Telas](#-detalhamento-visual-das-telas) •
[Mapa de Rotas](#-mapa-de-rotas-e-controle-de-acesso) •
[Stack](#-stack-tecnológica) •
[Instalação](#-como-rodar-localmente) •
[Autor](#-autor)

</div>

---

## 🚀 Sobre o Projeto

O **Super Facilita Chat** é a interface web de uma plataforma SaaS multitenant voltada para atendimento automatizado, vendas e campanhas ativas no WhatsApp, operando 100% sobre a **API Oficial da Meta (WhatsApp Cloud API)** com suporte à **Inteligência Artificial (Google Gemini)**.

A aplicação foi arquitetada com foco em **clareza visual**, **baixa curva de aprendizado** e **alta performance**:

- **Code Splitting nativo (`React.lazy` + `Suspense`):** A Landing Page e o fluxo de autenticação carregam instantaneamente, enquanto os módulos operacionais pesados são carregados sob demanda.
- **Design System Semântico (Light & Dark Mode):** Tokens consistentes (`bg-page`, `bg-surface`, `border-border`, `text-text-primary`, `saas-primary`) e preview fiel de mensagens do WhatsApp (incluindo fundo `#202c33` no tema escuro).
- **Tempo Real sem Reload:** Sincronização instantânea de mensagens, status de leitura e alertas via **Socket.IO** + notificações push via **Firebase Cloud Messaging (FCM)**.
- **Compliance Visual da Meta:** Alertas contextuais de janela de atendimento de 24 horas, validação de templates oficiais e bloqueio inteligente por status da assinatura.

---

## 🧭 Arquitetura Visual e Fluxo de Navegação

```mermaid
flowchart TD
    A[🌐 Visitante] --> B[/ Landing Page]
    A --> H[/help Central de Ajuda SEO]
    A --> CK[/checkout Contratação]
    B --> L[/login · /forgot-password · /reset-password]
    L -->|JWT Auth| G{🛡️ PrivateRoute + AgreementGuard}
    G -->|Termos Pendentes| T[📄 Aceite de Termos & Privacidade]
    G -->|Autorizado| LY[🧩 Layout Principal: Sidebar + TopNavBar + Theme Toggle]

    LY --> D[📊 /dashboard]
    LY --> C[💬 /chat Tempo Real]
    LY --> CT[👥 /contacts CRM]
    LY --> BM[📣 /bulk-message Campanhas]
    LY --> TP[📄 /templates Modelos Meta]
    LY --> PR[📦 /products Catálogo]
    LY --> FN[🔀 /funnels Funis & FAQ]
    LY --> ST[⚙️ /settings Bots & WhatsApp]
    LY --> PF[👤 /profile & /change-password]

    A -.->|Super Admin| SA[🛡️ /super-admin-plans]
```

---

## 🎨 Detalhamento Visual das Telas

### 1. Experiência Pública, Conversão & Onboarding

#### 🌐 Landing Page (`/`)
- **Identidade visual:** Estética *dark* moderna (`#090d1a`) com gradientes vibrantes (laranja, rosa e violeta) e tipografia de alto contraste.
- **Elementos de confiança:** Selo visual de destaque **API Oficial Meta • Sem Risco de Bloqueio**, cards de diferenciais (incluindo IA que entende e transcreve áudios), tabela dinâmica de planos consumidos da API e botão flutuante de contato via WhatsApp.

#### 🔐 Autenticação (`/login`, `/forgot-password`, `/reset-password`) & Checkout (`/checkout`)
- Interface limpa e centralizada para login com JWT, recuperação e redefinição de senha via e-mail.
- Página dedicada de **Checkout** para contratação de planos SaaS.
- **`AgreementGuard`:** Camada visual de proteção que valida automaticamente o aceite da **Política de Privacidade** (`/privacy-policy`) e dos **Termos de Uso** (`/terms-of-use`) antes de liberar o painel operacional.

#### 📚 Central de Ajuda (`/help` e `/help/:articleId`)
- Base de conhecimento pública otimizada para SEO com `react-helmet-async`.
- Artigos estruturados passo a passo com alertas estratégicos e pontos de atenção (como o guia completo de **Verificação na Meta** e cadastro de método de pagamento em `src/tutorials/articles/`).

---

### 2. Shell Global da Aplicação (`Layout`)

Todas as telas privadas compartilham uma moldura visual responsiva:
- **Sidebar Retrátil:** Menu lateral colapsável no desktop e gaveta deslizante (*drawer*) no mobile, destacando o módulo ativo.
- **TopNavBar:** Saudação contextual ao usuário, controle rápido de **Modo Claro / Modo Escuro** e acesso ao perfil.
- **Feedback Global:** Sistema unificado de notificações *Toast* (`Toaster`) para confirmações, avisos e erros de API.

---

### 3. Operação Diária & Atendimento

#### 📊 Dashboard (`/dashboard`)
Painel gerencial com visão consolidada dos principais indicadores da operação: volume de conversas, base de contatos e desempenho dos assistentes conectados.

#### 💬 Chat em Tempo Real (`/chat`)
O núcleo operacional do sistema, organizado em **3 colunas responsivas** no desktop e navegação por camadas no mobile:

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
| **Eventos do Sistema** | Pílulas centrais discretas (`⚡ Automação: ...`) marcando ações internas sem poluir os balões de conversa. |
| **Mídia & Voz** | Upload de imagens, vídeos e documentos + gravador de áudio nativo com cronômetro e pré-escuta antes do envio. |
| **Painel Lateral (`ContactInfoPanel`)** | Coluna retrátil à direita com informações cadastrais, etiquetas e contexto do lead. |

> [!IMPORTANT]
> **Blindagem Visual no Campo de Envio:**
> - **Janela de 24h Encerrada:** Exibe um card de alerta âmbar bloqueando texto livre e oferecendo abertura direta do **Seletor de Templates Aprovados** (com preenchimento dinâmico de variáveis `{{1}}`, `{{2}}`), além de opção de desbloqueio manual com aviso de risco.
> - **Assinatura Pendente/Inativa:** Exibe banner vermelho contextual impedindo disparos e direcionando para regularização imediata.

---

### 4. CRM, Campanhas & Automação Comercial

#### 👥 Gestão de Contatos (`/contacts`)
CRM visual para busca, filtragem por tags/listas, cadastro manual, edição e exclusão de leads, com atalho direto de 1 clique para abrir a conversa do contato em `/chat`.

#### 📣 Disparo em Massa / Campanhas (`/bulk-message`)
Fluxo guiado para campanhas ativas dentro das políticas oficiais da Meta:
- **Segmentação de público:** Seleção por listas/tags salvas ou importação direta de planilhas **Excel/CSV** (`.xlsx` / `.csv` via **SheetJS**) com barra de progresso em tempo real.
- **Conteúdo rico:** Seleção de templates aprovados, mapeamento dinâmico de variáveis, cabeçalhos em mídia (**Imagem, Vídeo ou Documento**) e botões interativos (*Resposta Rápida*, *URL* e *Telefone*).

#### 📄 Modelos de Mensagem (`/templates`)
Central de criação, visualização e sincronização de templates oficiais com a Meta:
- **Selos visuais de status:** `APPROVED`, `PENDING`, `REJECTED`, `PAUSED` e `DRAFT`.
- **Galeria de Modelos Prontos (`TemplateExamples`):** Cards interativos em grid responsivo (`1` a `4` colunas) com **preview fiel ao balão do WhatsApp** (cabeçalho, corpo com variáveis `{{1}}`, rodapé e botões) para casos prontos como *Oferta Especial*, *Cobrança PIX* e *Boas-vindas*, aplicáveis com 1 clique.

#### 📦 Produtos (`/products`) & 🔀 Funis de Vendas (`/funnels`)
- **Catálogo de Produtos:** Cadastro de itens com definição de **palavras-chave gatilho** que acionam automaticamente a abordagem comercial.
- **Funis & Gatilhos Rápidos:** Configuração das mensagens iniciais vinculadas aos produtos e respostas instantâneas de FAQ (frete, taxas, cancelamento e objeções frequentes).

---

### 5. Configurações, Conta & Super Admin

| Tela | Rota | Principais Recursos Visuais |
| :--- | :--- | :--- |
| **Configurações** | `/settings` | Gestão de Bots/Tenants (empresa, nome do assistente, API Key Google Gemini, prompt personalizado, webhook), gerenciamento de **Sessões Oficiais do WhatsApp** (conectar, renomear, desconectar) e geração de token para **Impressão Térmica**. |
| **Perfil & Segurança** | `/profile` · `/change-password` | Atualização de dados cadastrais da conta autenticada e troca segura de senha. |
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
| **Core & Build** | React `19.2`, TypeScript `5.9`, Vite |
| **Roteamento** | React Router DOM (com `React.lazy` & `Suspense`) |
| **Estilização & Ícones** | Tailwind CSS, `clsx`, Lucide React `0.554`, React Feather |
| **HTTP & Tempo Real** | Axios `1.13` (interceptors JWT + tratamento `401`), Socket.IO Client `4.8` |
| **Notificações Push** | Firebase `12.6` (Firebase Cloud Messaging) |
| **Planilhas & Dados** | SheetJS (`xlsx` `0.18.5`) |
| **SEO & Metadados** | `react-helmet-async` `3.0` |

---

## 📁 Estrutura de Pastas

```text
src/
├── auth/                  # AuthContext, PrivateRoute e PublicOnlyRoute
├── components/            # Layout, ChatArea, ContactList, ContactInfoPanel, TemplateExamples, AgreementGuard
├── pages/                 # Telas principais (Dashboard, Chat, Funnels, Products, BulkMessage, Settings, etc.)
│   └── admin/             # AdminPage (gestão de planos e clientes SaaS)
├── services/              # Instância Axios configurada com interceptors (api.ts)
├── tutorials/             # Artigos estruturados da Central de Ajuda
│   └── articles/          # Ex.: MetaVerificationArticle.tsx
├── types/                 # Tipagens TypeScript compartilhadas
├── ui/                    # Componentes de interface e notificações (Toaster)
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
   git clone https://github.com/AlexJSMartins/painel-crm-whatsapp.git
   cd painel-crm-whatsapp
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

Desenvolvido por **Alex** *(substitua pelo seu nome completo se desejar)*

[![Email](https://img.shields.io/badge/E--mail-seuemail%40dominio.com-EA4335?style=for-the-badge&logo=gmail&logoColor=white)](mailto:alexsoares848@gmail.com)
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