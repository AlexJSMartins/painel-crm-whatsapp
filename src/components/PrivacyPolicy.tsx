

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#102222] px-4 py-10">
      <div className="mx-auto max-w-4xl rounded-xl bg-white dark:bg-[#193535] p-6 sm:p-10 shadow-lg">
        
        {/* Header */}
        <header className="mb-10 border-b border-slate-200 dark:border-white/10 pb-6 text-center">
          <h1 className="text-3xl sm:text-4xl font-bold text-blue-600">
            Política de Privacidade
          </h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            <strong>AJSDigital</strong> • Soluções em Automação e IA
          </p>
        </header>

        {/* Conteúdo */}
        <main className="space-y-6 text-slate-700 dark:text-slate-300  text-justify leading-relaxed">

          <p>
            Esta Política de Privacidade descreve como a{" "}
            <strong>AJSDigital</strong> (CNPJ{" "}
            <strong>63.734.327/0001-07</strong>), com sede em{" "}
            <strong>São José do Rio Preto - SP</strong>, coleta, usa, armazena e
            protege os dados pessoais dos usuários ao utilizar nossa plataforma
            SaaS de automação para WhatsApp.
          </p>

          <p>
            Estamos comprometidos com a{" "}
            <strong>Lei Geral de Proteção de Dados (LGPD – Lei nº 13.709/2018)</strong>{" "}
            e com as políticas da Meta Platforms, Inc.
          </p>

          {/* Seção */}
          <h2 className="border-l-4 border-blue-600 pl-3 text-xl font-semibold text-slate-900 dark:text-white">
            1. Informações Coletadas
          </h2>

          <h3 className="text-lg font-medium text-slate-800 dark:text-slate-200">
            1.1 Informações fornecidas pelo usuário
          </h3>

          <ul className="list-disc pl-6 space-y-1">
            <li>Nome completo e informações de contato</li>
            <li>E-mail e número de telefone</li>
            <li>Dados da empresa e faturamento</li>
            <li>Credenciais de autenticação (criptografadas)</li>
          </ul>

          <h3 className="text-lg font-medium text-slate-800 dark:text-slate-200">
            1.2 Informações coletadas automaticamente
          </h3>

          <ul className="list-disc pl-6 space-y-1">
            <li>Endereço IP e tipo de navegador</li>
            <li>Logs de acesso, data e horário</li>
            <li>Métricas de uso da plataforma</li>
          </ul>

          {/* Highlight */}
          <div className="rounded-lg border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950 p-4 text-blue-800 dark:text-blue-300">
            <p className="mb-2 font-medium">
              Integração com Meta (Facebook / WhatsApp)
            </p>
            <ul className="list-disc pl-6 space-y-1 text-sm">
              <li>Business Manager ID</li>
              <li>WABA ID</li>
              <li>Phone Number ID</li>
              <li>Tokens de acesso</li>
            </ul>
          </div>

          {/* IA */}
          <h2 className="border-l-4 border-blue-600 pl-3 text-xl font-semibold text-slate-900 dark:text-white">
            2. Processamento por Inteligência Artificial
          </h2>

          <p>
            Utilizamos a tecnologia <strong>Google Gemini (Google AI)</strong>{" "}
            para processamento de respostas automáticas, em conformidade com os
            termos das APIs da Google.
          </p>

          {/* Uso */}
          <h2 className="border-l-4 border-blue-600 pl-3 text-xl font-semibold text-slate-900 dark:text-white">
            3. Uso das Informações
          </h2>

          <ul className="list-disc pl-6 space-y-1">
            <li>Operação do serviço</li>
            <li>Automação de mensagens</li>
            <li>Gestão de funis e atendimentos</li>
            <li>Melhorias da plataforma</li>
            <li>Cumprimento legal</li>
          </ul>

          {/* Responsabilidade */}
          <div className="rounded-lg border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950 p-4 text-blue-800 dark:text-blue-300">
            <p>
              A AJSDigital atua como <strong>provedora de tecnologia</strong>.
              O cliente é o único responsável pelo conteúdo das mensagens e pelo
              consentimento (opt-in) dos destinatários.
            </p>
          </div>

          {/* Contato */}
          <h2 className="border-l-4 border-blue-600 pl-3 text-xl font-semibold text-slate-900 dark:text-white">
            Contato
          </h2>

          <p>
            📧{" "}
            <a
              href="mailto:suporte@ajsdigital.com.br"
              className="text-blue-600 hover:underline"
            >
              suporte@ajsdigital.com.br
            </a>
            <br />
            🌐{" "}
            <a
              href="https://portfolioalex.com.br/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline"
            >
              https://portfolioalex.com.br/
            </a>
          </p>
        </main>

        {/* Footer */}
        <footer className="mt-12 border-t border-slate-200 dark:border-white/10 pt-6 text-center text-sm text-slate-500">
          <p>© 2026 AJSDigital. Todos os direitos reservados.</p>
          <p>Última atualização: <strong>09/01/2026</strong></p>
        </footer>
      </div>
    </div>
  );
}
