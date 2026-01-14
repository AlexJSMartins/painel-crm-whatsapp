// frontend/src/components/WhatsAppConnectButton.tsx
import React, { useEffect, useRef } from 'react';
import { Facebook } from 'lucide-react';
import { loadFacebookSdk } from '../lib/facebookSdk';

const API_URL = import.meta.env.VITE_BACKEND_API_URL;
const APP_ID = import.meta.env.VITE_META_APP_ID;
const CONFIG_ID = import.meta.env.VITE_META_CONFIG_ID;


// Agora usamos a URL dinâmica do navegador para evitar o erro de mismatch.

declare global {
  interface Window {
    FB: any;
  }
}

interface Props {
  onSuccess: () => void;
}

export const WhatsAppConnectButton: React.FC<Props> = ({ onSuccess }) => {
  const oauthCode = useRef<string | null>(null);
  const signupData = useRef<{ wabaId: string; phoneId: string } | null>(null);
  const checkInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  // ✅ NOVA FUNÇÃO: Captura a URL exata onde o usuário está (com ou sem barra no final)
  // Isso resolve o erro "Error validating verification code"
  const getCurrentRedirectUri = () => {
    return window.location.origin + window.location.pathname;
  };

  useEffect(() => {
    const handler = (event: MessageEvent) => {
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        if (data?.type === 'WA_EMBEDDED_SIGNUP') {
          if (data.event === 'FINISH') {
            console.log('✅ IDs capturados:', data.data);
            const { waba_id, phone_number_id } = data.data;
            signupData.current = { wabaId: waba_id, phoneId: phone_number_id };
          } else if (data.event === 'CANCEL') {
            if (checkInterval.current) clearInterval(checkInterval.current);
          }
        }
      } catch (e) {}
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, []);

  const waitForDataAndSend = () => {
    if (checkInterval.current) clearInterval(checkInterval.current);
    let attempts = 0;
    
    checkInterval.current = setInterval(() => {
      attempts++;
      if (oauthCode.current && signupData.current) {
        clearInterval(checkInterval.current!);
        sendToBackend(oauthCode.current, signupData.current.wabaId, signupData.current.phoneId);
        return;
      }
      if (attempts >= 30) {
        clearInterval(checkInterval.current!);
        alert('Tempo esgotado. Facebook não enviou os dados.');
      }
    }, 500);
  };

  const launchSignup = async () => {
    try {
      oauthCode.current = null;
      signupData.current = null;
      await loadFacebookSdk(APP_ID);

      // Log para conferir qual URL o navegador está usando
      const currentUri = getCurrentRedirectUri();
      console.log(`👉 Iniciando login. URL dinâmica detectada: ${currentUri}`);

      window.FB.login(
        (response: any) => {
          if (response?.authResponse?.code) {
            oauthCode.current = response.authResponse.code;
            waitForDataAndSend();
          } else {
            console.log('🚫 Login cancelado.');
          }
        },
        {
          config_id: CONFIG_ID,
          response_type: 'code',
          override_default_response_type: true,
          // ❌ REMOVIDO: redirect_uri
          // Ao remover, o Facebook assume automaticamente a URL atual da página.
          scope: 'business_management,whatsapp_business_management,whatsapp_business_messaging,whatsapp_business_manage_events'
        }
      );
    } catch (e) {
      console.error(e);
      alert('Erro ao iniciar');
    }
  };

  const sendToBackend = async (code: string, wabaId: string, phoneId: string) => {
    try {
      const token = localStorage.getItem('crm_token');

      
      // Capturamos a URL atual novamente e enviamos para o backend.
      // Assim, o backend dirá ao Facebook: "O código foi gerado AQUI".
      const dynamicUri = getCurrentRedirectUri();

      const res = await fetch(`${API_URL}/auth/whatsapp/callback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify({
          code,
          redirect_uri: dynamicUri, // Envia a URL dinâmica correta
          waba_id: wabaId,
          phone_id: phoneId,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Erro ao conectar');

      alert('WhatsApp conectado com sucesso!');
      onSuccess();
    } catch (err: any) {
      console.error(err);
      alert(err.message);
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