export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="mx-auto max-w-4xl bg-white dark:bg-slate-800 rounded-2xl shadow-xl overflow-hidden">

        {/* Header */}
        <header className=" bg-slate-900 px-8 py-10 text-white text-center">
          <h1 className="text-3xl font-extrabold tracking-tight mb-2">
            Política de Privacidade
          </h1>
          <p className="text-blue-100 font-medium">Super Facilita Chat by Super Facilita</p>
        </header>

        {/* Conteúdo */}
        <main className="px-8 py-10 space-y-8 text-slate-700 dark:text-slate-300 leading-relaxed">

          <p>
            Esta Política de Privacidade descreve como a{" "}
            <strong>Super Facilita</strong> (CNPJ{" "}
            <strong>63.734.327/0001-07</strong>), com sede em{" "}
            <strong>São José do Rio Preto - SP</strong>, coleta, usa, armazena e
            protege os dados pessoais dos usuários ao utilizar nossa plataforma
            SaaS de automação para WhatsApp e nosso aplicativo Android.
          </p>

          <p>
            Estamos comprometidos com a{" "}
            <strong>Lei Geral de Proteção de Dados (LGPD - Lei nº 13.709/2018)</strong>{" "}
            e com as políticas da Meta Platforms, Inc. e do Google Play.
          </p>

          {/* Seção 1 */}
          <section>
            <h2 className="border-l-4 border-blue-600 pl-3 text-xl font-semibold text-slate-900 dark:text-white mb-4">
              1. Informações Coletadas
            </h2>

            <h3 className="text-lg font-medium text-slate-800 dark:text-slate-200 mb-2 mt-4">
              1.1 Informações fornecidas pelo usuário (Contratante)
            </h3>
            <ul className="list-disc pl-6 space-y-1">
              <li>Nome completo e informações de contato (E-mail e número de telefone)</li>
              <li>Dados de faturamento (CPF ou CNPJ, CEP e endereço completo)</li>
              <li>Informações de pagamento (os dados do cartão de crédito são tokenizados e enviados diretamente ao gateway de pagamento, não sendo armazenados em nossos servidores)</li>
              <li>Credenciais de autenticação (senhas criptografadas)</li>
            </ul>

            <h3 className="text-lg font-medium text-slate-800 dark:text-slate-200 mb-2 mt-4">
              1.2 Informações coletadas automaticamente
            </h3>
            <ul className="list-disc pl-6 space-y-1">
              <li>Endereço IP, tipo de navegador e sistema operacional</li>
              <li>Logs de acesso, data e horário das interações na plataforma</li>
              <li>Métricas de uso do Dashboard e do Aplicativo Android</li>
            </ul>

            <h3 className="text-lg font-medium text-slate-800 dark:text-slate-200 mb-2 mt-4">
              1.3 Permissões do Dispositivo Android
            </h3>
            <p className="text-sm mt-2">
              Para fornecer funcionalidades essenciais, como o envio de fotos, áudios, vídeos e documentos nas conversas, o aplicativo Super Facilita poderá solicitar acesso à sua <strong>Câmera</strong> e ao <strong>Armazenamento/Galeria</strong> do dispositivo móvel. Essas permissões são utilizadas exclusivamente no momento do envio pelo usuário. O Super Facilita não acessa, copia ou armazena arquivos do seu dispositivo em segundo plano ou sem o seu consentimento explícito.
            </p>

            {/* Highlight Meta */}
            <div className="mt-6 rounded-lg border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/30 p-5 text-blue-800 dark:text-blue-300">
              <p className="mb-2 font-bold flex items-center gap-2">
                Integração Oficial com a Meta (WhatsApp Cloud API)
              </p>
              <p className="text-sm mb-3">Para o funcionamento do serviço, armazenamos de forma segura os dados da sua conexão oficial:</p>
              <ul className="list-disc pl-6 space-y-1 text-sm font-medium">
                <li>Business Manager ID (BM)</li>
                <li>WhatsApp Business Account ID (WABA ID)</li>
                <li>Phone Number ID</li>
                <li>Tokens de acesso (User Access Tokens)</li>
              </ul>
            </div>
          </section>

          {/* Seção 2 - IA e ÁUDIOS (MUITO IMPORTANTE) */}
          <section>
            <h2 className="border-l-4 border-blue-600 pl-3 text-xl font-semibold text-slate-900 dark:text-white mb-4">
              2. Processamento por Inteligência Artificial e Mídias
            </h2>
            <div className="space-y-4">
              <p>
                <strong>Processamento de Textos e Áudios:</strong> Utilizamos a tecnologia <strong>Google Gemini (Google AI)</strong> para transcrição de áudios enviados pelos clientes finais e para geração de respostas automáticas no chat.
              </p>
              <p>
                <strong>Privacidade na IA:</strong> Os dados (textos e áudios) transitados pela nossa plataforma são enviados para as APIs de IA de forma criptografada exclusivamente para gerar a resposta. Nós <strong>não autorizamos</strong> o uso dos dados de seus clientes para treinamento de modelos públicos de inteligência artificial de terceiros.
              </p>
              <p>
                <strong>Armazenamento de Mídia:</strong> Arquivos enviados através de Campanhas de Disparo em Massa (Imagens, Vídeos ou PDFs) são temporariamente hospedados em nossos servidores em nuvem para viabilizar o envio via API da Meta, sendo submetidos a rotinas de exclusão programadas.
              </p>
            </div>
          </section>

          {/* Seção 3 */}
          <section>
            <h2 className="border-l-4 border-blue-600 pl-3 text-xl font-semibold text-slate-900 dark:text-white mb-4">
              3. Uso das Informações e Transferência
            </h2>
            <p className="mb-3">Os dados coletados são utilizados exclusivamente para:</p>
            <ul className="list-disc pl-6 space-y-1 mb-4">
              <li>Operação, manutenção e fornecimento do serviço contratado</li>
              <li>Automação de mensagens e disparos em massa solicitados pelo usuário</li>
              <li>Gestão de funis, atendimento e faturamento</li>
              <li>Suporte técnico e melhorias contínuas da plataforma</li>
              <li>Cumprimento de obrigações legais e regulatórias</li>
            </ul>

            <h3 className="text-lg font-medium text-slate-800 dark:text-slate-200 mb-2 mt-4">
              3.1 Transferência Internacional
            </h3>
            <p>
              A Super Facilita utiliza infraestrutura em nuvem e serviços de terceiros (como Google e Meta) que podem possuir servidores no exterior (ex: Estados Unidos). Ao utilizar a plataforma, o Contratante concorda que os dados poderão ser transferidos internacionalmente, sempre respeitando os padrões de segurança exigidos pela legislação brasileira.
            </p>
          </section>

          {/* Seção 4 - Serviços de Terceiros */}
          <section>
            <h2 className="border-l-4 border-blue-600 pl-3 text-xl font-semibold text-slate-900 dark:text-white mb-4">
              4. Serviços de Terceiros e Parceiros
            </h2>
            <p className="mb-3">
              O aplicativo pode utilizar serviços de terceiros que podem coletar informações usadas para identificá-lo (como o <strong>Google Play Services</strong> e <strong>Firebase Analytics</strong>). Esses serviços são usados exclusivamente para monitorar o desempenho do aplicativo, relatar falhas (crashes) e melhorar a experiência do usuário.
            </p>
            <p>
              <strong>Processamento de Pagamentos (Checkout Transparente):</strong> Para processar sua assinatura, compartilhamos suas informações de faturamento (Nome, CPF/CNPJ e endereço) com nosso parceiro de pagamentos (Asaas). Os dados do seu cartão de crédito são inseridos em um ambiente seguro, criptografados e convertidos em um token diretamente pelo gateway. A Super Facilita não tem acesso e não armazena o número completo do seu cartão de crédito ou o código de segurança (CVV).
            </p>
          </section>

          {/* Seção 5 - Exclusão de Dados */}
          <section>
            <h2 className="border-l-4 border-blue-600 pl-3 text-xl font-semibold text-slate-900 dark:text-white mb-4">
              5. Exclusão de Conta e Dados Pessoais
            </h2>
            <div className="rounded-lg border border-red-100 dark:border-red-900/50 bg-red-50 dark:bg-red-900/20 p-5">
              <p>
                O Super Facilita respeita o seu direito ao esquecimento. Se você desejar excluir sua conta e todos os dados associados a ela em nossos servidores, você pode solicitar a exclusão diretamente pelo aplicativo (acessando <strong>Configurações &gt; Excluir Conta</strong>) ou entrando em contato através do <strong>
                  <a
                    href={`https://wa.me/${import.meta.env.VITE_WHATSAPP_NUMBER || ""}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium text-violet-600 hover:text-violet-800 transition-colors"
                  >
                    WhatsApp de Suporte
                  </a></strong> ou pelo e-mail <strong>suporte@superfacilitachat.com</strong>.
              </p>
              <p className="mt-2">
                Após a solicitação, seus dados pessoais e de acesso serão permanentemente removidos de nosso banco de dados em até 15 dias úteis, ressalvados apenas os dados que precisamos manter por obrigação legal ou regulatória.
              </p>
              <p className="mt-4 text-sm font-semibold">
                *Nota sobre o Marco Civil da Internet: Mesmo após a solicitação de exclusão, a Super Facilita reterá os registros de acesso (endereço IP, data e hora de login) do Usuário Contratante pelo prazo mínimo de 6 (seis) meses, em cumprimento ao Art. 15 da Lei nº 12.965/2014.
              </p>
            </div>
          </section>

          {/* Seção 6 - RESPONSABILIDADE (LGPD) */}
          <section>
            <h2 className="border-l-4 border-blue-600 pl-3 text-xl font-semibold text-slate-900 dark:text-white mb-4">
              6. Papéis na LGPD (Controlador e Operador)
            </h2>
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-5">
              <p className="mb-3">
                Para fins da Lei Geral de Proteção de Dados, a <strong>Super Facilita atua estritamente como Operadora de Dados</strong>. Nós apenas processamos informações sob as instruções da sua empresa.
              </p>
              <p>
                <strong>Você (O Contratante) é o Controlador dos Dados</strong> dos seus clientes finais. Você é o único responsável legal por garantir que possui o consentimento (Opt-in) adequado para inserir o contato na plataforma, coletar seus áudios/mensagens e realizar disparos de marketing em massa.
              </p>
            </div>
          </section>

          {/* Contato */}
          <section>
            <h2 className="border-l-4 border-blue-600 pl-3 text-xl font-semibold text-slate-900 dark:text-white mb-4">
              7. Contato e Encarregado de Dados
            </h2>
            <p className="mb-2">Para solicitações de exclusão de conta, dúvidas ou exercício de direitos sob a LGPD, entre em contato:</p>
            <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-lg inline-block border border-slate-200 dark:border-slate-700">
              <p>
                📧 E-mail:{" "}
                <a href="mailto:suporte@superfacilitachat.com" className="text-blue-600 dark:text-blue-400 font-medium hover:underline">
                  suporte@superfacilitachat.com
                </a>
              </p>
              <p className="mt-2">
                🌐 Website:{" "}
                <a href="https://superfacilitachat.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 font-medium hover:underline">
                  https://superfacilitachat.com
                </a>
              </p>
            </div>
          </section>

        </main>

        {/* Footer */}
        <footer className="bg-slate-100 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700/50 py-6 text-center text-sm text-slate-500 dark:text-slate-400">
          <p>© 2026 Super Facilita. Todos os direitos reservados.</p>
          <p className="mt-1">Última atualização: <strong>27 de Março de 2026</strong></p>
        </footer>

      </div>
    </div>
  );
}