// src/components/WhatsAppConnectButton.tsx
import React, { useEffect, useRef } from 'react';
import { Facebook } from 'lucide-react';
import { loadFacebookSdk } from '../lib/facebookSdk';

const API_URL = import.meta.env.VITE_BACKEND_API_URL;
const APP_ID = import.meta.env.VITE_META_APP_ID;
const CONFIG_ID = import.meta.env.VITE_META_CONFIG_ID;
// Garante que a Redirect URI seja a base do site se a env estiver vazia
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
  // 1️⃣ Refs para guardar os dados sem causar re-render
  const oauthCode = useRef<string | null>(null);
  const signupData = useRef<{ wabaId: string; phoneId: string } | null>(null);
  const checkInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  // 2️⃣ Listener: Fica ouvindo o popup do Facebook gritar os IDs
  useEffect(() => {
    const handler = (event: MessageEvent) => {
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;

        // Filtra apenas mensagens do Embedded Signup
        if (data?.type === 'WA_EMBEDDED_SIGNUP') {
          if (data.event === 'FINISH') {
            console.log('✅ [Frontend] IDs recebidos do Popup:', data.data);
            const { waba_id, phone_number_id } = data.data;
            // Salva na memória
            signupData.current = { wabaId: waba_id, phoneId: phone_number_id };
          } 
          else if (data.event === 'CANCEL') {
            console.warn('❌ [Frontend] Usuário cancelou.');
            if (checkInterval.current) clearInterval(checkInterval.current);
          }
        }
      } catch (e) {
        // Ignora lixo de outras extensões
      }
    };

    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, []);

  // 3️⃣ A MÁGICA: Função que espera os dados chegarem antes de enviar
  const waitForDataAndSend = () => {
    if (checkInterval.current) clearInterval(checkInterval.current);

    let attempts = 0;
    const maxAttempts = 30; // Tenta por 15 segundos (30 * 500ms)

    console.log('⏳ [Frontend] Iniciando espera pelos IDs do WhatsApp...');

    checkInterval.current = setInterval(() => {
      attempts++;
      
      // Cenário PERFEITO: Temos o Código E os IDs
      if (oauthCode.current && signupData.current) {
        console.log('🚀 [Frontend] Tudo pronto! Enviando para o Backend...');
        clearInterval(checkInterval.current!);
        
        sendToBackend(
          oauthCode.current, 
          signupData.current.wabaId, 
          signupData.current.phoneId
        );
        return;
      }

      // Feedback no console
      if (attempts % 2 === 0) {
        console.log(`... esperando dados (Tentativa ${attempts}/${maxAttempts}) 
        Code: ${!!oauthCode.current}, IDs: ${!!signupData.current}`);
      }

      // Timeout (Desistir)
      if (attempts >= maxAttempts) {
        clearInterval(checkInterval.current!);
        console.error('❌ [Frontend] Timeout: O Facebook não enviou os IDs a tempo.');
        alert('O processo demorou muito. Verifique se você completou todas as etapas no popup e tente novamente.');
      }
    }, 500); // Checa a cada meio segundo
  };

  const launchSignup = async () => {
    try {
      // Limpa dados antigos
      oauthCode.current = null;
      signupData.current = null;

      await loadFacebookSdk(APP_ID);

      console.log('👉 [Frontend] Abrindo Popup FB.login...');
      window.FB.login(
        (response: any) => {
          if (response?.authResponse?.code) {
            console.log('✅ [Frontend] FB.login finalizado. Código recebido.');
            oauthCode.current = response.authResponse.code;
            
            // NÃO envia direto. Inicia a espera segura.
            waitForDataAndSend();
          } else {
            console.log('🚫 [Frontend] Login cancelado.');
          }
        },
        {
          config_id: CONFIG_ID,
          response_type: 'code',
          override_default_response_type: true,
          redirect_uri: REDIRECT_URI, // Importante: Tem que bater com o painel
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
      const correctRedirectUri = REDIRECT_URI;

      const res = await fetch(`${API_URL}/auth/whatsapp/callback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify({
          code,
          redirect_uri: correctRedirectUri,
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