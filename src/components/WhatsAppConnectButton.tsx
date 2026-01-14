import React, { useEffect, useRef } from 'react';
import { Facebook } from 'lucide-react';
import { loadFacebookSdk } from '../lib/facebookSdk';

const API_URL = import.meta.env.VITE_BACKEND_API_URL;
const APP_ID = import.meta.env.VITE_META_APP_ID;
const CONFIG_ID = import.meta.env.VITE_META_CONFIG_ID;
// Ajuste para pegar a URL base limpa se a variável estiver vazia
const REDIRECT_URI = import.meta.env.VITE_META_REDIRECT_URI || window.location.origin + '/';

declare global {
  interface Window {
    FB: any;
  }
}

interface Props {
  onSuccess: () => void;
}

export const WhatsAppConnectButton: React.FC<Props> = ({ onSuccess }) => {
  // Guardamos os dados em refs para persistir entre renderizações sem re-renderizar
  const oauthCode = useRef<string | null>(null);
  const signupData = useRef<{ wabaId: string; phoneId: string } | null>(null);
  const checkInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  // 🔔 1. Listener do Embedded Signup (Ouvindo o Popup)
  useEffect(() => {
    const handler = (event: MessageEvent) => {
      try {
        // Tenta parsear o dado (o Facebook manda JSON string ou Objeto dependendo do browser)
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;

        if (data?.type === 'WA_EMBEDDED_SIGNUP') {
          if (data.event === 'FINISH') {
            console.log('✅ [Frontend] Evento FINISH recebido!', data.data);
            const { waba_id, phone_number_id } = data.data;
            
            // Salva os IDs
            signupData.current = { wabaId: waba_id, phoneId: phone_number_id };
          } 
          else if (data.event === 'CANCEL') {
            console.warn('❌ [Frontend] Usuário cancelou o fluxo.');
            if (checkInterval.current) clearInterval(checkInterval.current);
          }
        }
      } catch (e) {
        // Ignora mensagens de outras extensões
      }
    };

    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, []);

  // 🚀 2. Função que tenta enviar para o Backend (com Retry)
  const attemptSendToBackend = () => {
    // Limpa qualquer intervalo anterior para não duplicar
    if (checkInterval.current) clearInterval(checkInterval.current);

    let attempts = 0;
    const maxAttempts = 20; // Tenta por 10 segundos (20 * 500ms)

    checkInterval.current = setInterval(() => {
      attempts++;
      console.log(`⏳ [Frontend] Verificando dados... Tentativa ${attempts}/${maxAttempts}`);

      // Cenário A: Temos Código E Temos IDs -> ENVIAR
      if (oauthCode.current && signupData.current) {
        console.log('🚀 [Frontend] Dados completos! Enviando...');
        clearInterval(checkInterval.current!);
        
        sendToBackend(
          oauthCode.current, 
          signupData.current.wabaId, 
          signupData.current.phoneId
        );
        return;
      }

      // Cenário B: Passou do limite de tempo
      if (attempts >= maxAttempts) {
        clearInterval(checkInterval.current!);
        console.error('❌ [Frontend] Timeout: IDs não recebidos do Facebook.');
        alert('O Facebook não retornou os dados do número a tempo. Por favor, tente novamente ou verifique se completou o cadastro.');
      }
    }, 500); // Checa a cada meio segundo
  };

  const launchSignup = async () => {
    try {
      // Limpa dados antigos
      oauthCode.current = null;
      signupData.current = null;

      await loadFacebookSdk(APP_ID);

      console.log('👉 [Frontend] Iniciando FB.login...');
      window.FB.login(
        (response: any) => {
          if (response?.authResponse?.code) {
            console.log('✅ [Frontend] FB.login retornou CODE.');
            oauthCode.current = response.authResponse.code;
            
            // Inicia o processo de espera pelos IDs
            attemptSendToBackend();
          } else {
            console.log('🚫 [Frontend] Login cancelado/falhou.');
          }
        },
        {
          config_id: CONFIG_ID,
          response_type: 'code',
          override_default_response_type: true,
          redirect_uri: REDIRECT_URI, // Importante enviar a mesma URI
          scope: 'business_management,whatsapp_business_management,whatsapp_business_messaging,whatsapp_business_manage_events'
        }
      );
    } catch (e) {
      console.error(e);
      alert('Erro ao iniciar Embedded Signup');
    }
  };

  const sendToBackend = async (code: string, wabaId: string, phoneId: string) => {
    try {
      const token = localStorage.getItem('crm_token');
      // Pega a URL exata do navegador para validar o redirect_uri
      const currentUrl = window.location.href; 

      const res = await fetch(`${API_URL}/auth/whatsapp/callback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify({
          code,
          redirect_uri: currentUrl, // Manda a URL atual
          waba_id: wabaId,
          phone_id: phoneId,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Erro ao conectar WhatsApp');
      }

      alert('WhatsApp conectado com sucesso!');
      onSuccess();
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Erro ao salvar WhatsApp');
    }
  };

  return (
    <button
      onClick={launchSignup}
      className="flex items-center gap-2 bg-[#1877F2] hover:bg-[#166fe5] text-white px-4 py-2 rounded-lg font-bold shadow-sm transition-all text-sm"
    >
      <Facebook size={18} />
      Conectar WhatsApp
    </button>
  );
};