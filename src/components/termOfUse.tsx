import React from 'react';
import { ArrowLeft, FileText } from 'lucide-react';
import { Link } from 'react-router-dom'; // Assumindo que você usa react-router-dom

export const TermsOfUse: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        
        {/* Botão Voltar */}
        <div className="mb-8">
          <Link 
            to="/" 
            className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-violet-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar para a página inicial
          </Link>
        </div>

        {/* Container do Documento */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
          
          {/* Cabeçalho do Documento */}
          <div className="bg-slate-900 px-8 py-10 sm:px-12 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-violet-500/20 mb-6">
              <FileText className="w-8 h-8 text-violet-400" />
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-4">
              Termos de Uso
            </h1>
            <p className="text-slate-400 font-medium">
              Super Facilita Chat
            </p>
            <p className="text-slate-500 text-sm mt-2">
              Última atualização: 13 de Fevereiro de 2026
            </p>
          </div>

          {/* Corpo do Documento */}
          <div className="px-8 py-10 sm:px-12 text-slate-700 space-y-8 leading-relaxed">
            
            <section>
              <p className="text-lg text-slate-600 font-medium">
                Bem-vindo(a) ao Super Facilita Chat, um serviço desenvolvido e operado pela <strong>AJSDigital</strong>.
              </p>
              <p className="mt-4">
                Estes Termos de Uso regulam o acesso e a utilização da nossa plataforma web (Dashboard), infraestrutura em nuvem e aplicativo móvel (Android). Ao criar uma conta e utilizar nossos serviços, você (doravante denominado "Usuário" ou "Cliente") concorda expressamente com as condições abaixo. Caso não concorde, por favor, não utilize a plataforma.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-slate-900 mb-4">1. Descrição do Serviço</h2>
              <p className="mb-4">
                O Super Facilita Chat é um software como serviço (SaaS) projetado para automação de atendimento e vendas via WhatsApp. Nossas principais funcionalidades incluem:
              </p>
              <ul className="list-disc pl-6 space-y-2 marker:text-violet-500">
                <li>Integração com a Cloud API Oficial do WhatsApp (Meta).</li>
                <li>Inteligência Artificial para leitura, transcrição de áudios e geração de respostas em texto (utilizando tecnologia Google Gemini).</li>
                <li>Módulo de disparos em massa (Campanhas).</li>
                <li>Gerenciamento de contatos e conversas via Dashboard Web e Aplicativo Mobile.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-slate-900 mb-4">2. Cadastro e Segurança da Conta</h2>
              <div className="space-y-3">
                <p><strong>2.1.</strong> Para utilizar a Plataforma, o Usuário deve fornecer informações precisas e mantê-las atualizadas.</p>
                <p><strong>2.2.</strong> A segurança das credenciais de acesso (login e senha) é de inteira responsabilidade do Usuário. A AJSDigital não se responsabiliza por perdas ou danos resultantes do uso não autorizado de sua conta.</p>
                <p><strong>2.3.</strong> É proibido compartilhar contas entre múltiplas empresas. Cada assinatura é válida para a operação de um único CNPJ/CPF titular.</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-bold text-slate-900 mb-4">3. Integração com a Meta (WhatsApp API) e IAs de Terceiros</h2>
              <div className="space-y-3">
                <p><strong>3.1. Conformidade com a Meta:</strong> O Super Facilita Chat utiliza a API Oficial do WhatsApp. O Usuário declara estar ciente e concordar integralmente com as Políticas de Negócios e Políticas de Comércio do WhatsApp (Meta).</p>
                <p><strong>3.2. Aprovações e Bloqueios:</strong> O envio de mensagens ativas (Templates/Disparos) está sujeito à aprovação prévia da Meta. A AJSDigital não tem o poder de aprovar templates e não se responsabiliza por bloqueios, suspensões ou banimentos do número do Usuário impostos pela Meta devido a denúncias de clientes, baixa qualidade do número ou violação de políticas.</p>
                <p><strong>3.3. Inteligência Artificial:</strong> Os serviços de transcrição de áudio e geração de respostas utilizam LLMs (Large Language Models) de terceiros. Embora a tecnologia seja altamente avançada, a IA pode, ocasionalmente, gerar respostas imprecisas ou inesperadas. O Usuário é responsável por monitorar as interações e pode intervir (pausar o bot) a qualquer momento.</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-bold text-slate-900 mb-4">4. Regras de Uso e Disparos em Massa (Anti-Spam)</h2>
              <div className="space-y-3">
                <p><strong>4.1.</strong> O Usuário concorda em utilizar o módulo de Disparos em Massa apenas para contatos que concederam permissão prévia (Opt-in) para receber mensagens.</p>
                <p><strong>4.2.</strong> É estritamente proibido o uso da plataforma para:</p>
                <ul className="list-disc pl-6 space-y-2 marker:text-red-500 text-slate-600">
                  <li>Envio de SPAM, correntes ou mensagens não solicitadas.</li>
                  <li>Compartilhamento de conteúdo ilegal, difamatório, pornográfico, fraudulento ou que viole direitos de propriedade intelectual.</li>
                  <li>Phishing ou coleta ilegal de dados de terceiros.</li>
                </ul>
                <p><strong>4.3.</strong> A violação destas regras pode resultar no banimento imediato da conta no Super Facilita Chat, sem direito a reembolso.</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-bold text-slate-900 mb-4">5. Planos, Pagamentos e Assinaturas</h2>
              <div className="space-y-3">
                <p><strong>5.1. Cobrança:</strong> O Super Facilita Chat funciona no modelo de assinatura (Mensal, Semestral ou Anual), cobrada de forma recorrente e antecipada.</p>
                <p><strong>5.2. Custos da Meta:</strong> Os valores pagos à AJSDigital referem-se exclusivamente ao uso da nossa plataforma e sistema de IA. Os custos cobrados pela Meta pelas conversas iniciadas (preços por conversa do WhatsApp Cloud API) são de responsabilidade do Usuário e faturados diretamente pela Meta ou pelo BSP parceiro.</p>
                <p><strong>5.3. Garantia de 7 Dias:</strong> Oferecemos uma garantia incondicional de 7 (sete) dias. Caso o Usuário não esteja satisfeito com o sistema, poderá solicitar o cancelamento e reembolso integral dentro deste prazo, a contar da data da primeira compra.</p>
                <p><strong>5.4. Cancelamento:</strong> Após o prazo de garantia, o Usuário pode cancelar sua assinatura a qualquer momento no painel de controle. O cancelamento interrompe as renovações futuras, mas não gera reembolso de valores já pagos por meses/períodos em uso.</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-bold text-slate-900 mb-4">6. Licença de Uso do Aplicativo Mobile</h2>
              <div className="space-y-3">
                <p><strong>6.1.</strong> Concedemos ao Usuário uma licença limitada, não exclusiva e intransferível para baixar, instalar e usar o aplicativo Android Super Facilita Chat estritamente para uso vinculado à sua assinatura ativa.</p>
                <p><strong>6.2.</strong> É proibido fazer engenharia reversa, descompilar ou tentar extrair o código-fonte do aplicativo ou da plataforma web.</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-bold text-slate-900 mb-4">7. Disponibilidade e Limitação de Responsabilidade</h2>
              <div className="space-y-3">
                <p><strong>7.1. Uptime:</strong> Trabalhamos para manter a plataforma disponível 24/7. No entanto, serviços baseados em nuvem estão sujeitos a manutenções e instabilidades temporárias.</p>
                <p><strong>7.2. APIs de Terceiros:</strong> Nossa plataforma depende do funcionamento da API do WhatsApp (Meta) e da API do Google (Gemini). A AJSDigital não se responsabiliza por quedas, lentidões ou indisponibilidades causadas por falhas técnicas nestas empresas terceiras.</p>
                <p><strong>7.3.</strong> Em nenhuma hipótese a AJSDigital será responsabilizada por lucros cessantes, perda de receita, perda de dados ou danos indiretos decorrentes da indisponibilidade temporária do sistema.</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-bold text-slate-900 mb-4">8. Privacidade e Proteção de Dados (LGPD)</h2>
              <div className="space-y-3">
                <p><strong>8.1.</strong> Atuamos como Operadores de Dados. Os dados dos seus clientes (leads, contatos, histórico de conversas e áudios) pertencem a você (Controlador de Dados).</p>
                <p><strong>8.2.</strong> Adotamos medidas de segurança padrão da indústria para proteger as informações na nuvem. Ao usar a transcrição, os áudios são processados por IAs de terceiros de forma efêmera e não utilizamos os dados dos seus clientes para treinar modelos abertos.</p>
                <p><strong>8.3.</strong> Para mais detalhes sobre como tratamos seus dados pessoais de cadastro, consulte nossa <Link to="https://superfacilita.com/privacy-policy" className="text-violet-600 hover:text-violet-700 font-medium underline underline-offset-2">Política de Privacidade</Link>.</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-bold text-slate-900 mb-4">9. Modificações nos Termos</h2>
              <p>
                A AJSDigital reserva-se o direito de alterar estes Termos de Uso a qualquer momento. Modificações significativas serão notificadas aos usuários ativos via e-mail ou aviso no Dashboard. O uso continuado da plataforma após as alterações constitui aceitação dos novos termos.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-slate-900 mb-4">10. Foro e Legislação Aplicável</h2>
              <p>
                Estes Termos são regidos pelas leis da República Federativa do Brasil. Para dirimir quaisquer controvérsias decorrentes deste documento, fica eleito o foro da comarca da sede da AJSDigital na cidade de <strong>São José do Rio Preto - SP</strong>, com renúncia expressa a qualquer outro, por mais privilegiado que seja.
              </p>
            </section>

          </div>
          
          {/* Rodapé do Documento */}
          <div className="bg-slate-50 px-8 py-8 sm:px-12 border-t border-slate-200">
            <h3 className="font-bold text-slate-900 mb-2">AJSDigital - Super Facilita Chat</h3>
            <p className="text-slate-600 mb-4">
              Dúvidas? Entre em contato pelo nosso suporte:
            </p>
            <div className="flex gap-4">
              <a 
                href="mailto:contato@ajsdigital.com" 
                className="text-sm font-medium text-violet-600 hover:text-violet-800 transition-colors"
              >
                suporte@superfacilita.com
              </a>
              <span className="text-slate-300">|</span>
              <a 
                href="https://wa.me/5517992060347" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-sm font-medium text-violet-600 hover:text-violet-800 transition-colors"
              >
                WhatsApp de Suporte
              </a>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};