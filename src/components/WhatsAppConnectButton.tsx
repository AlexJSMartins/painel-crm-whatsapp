// frontend/src/components/WhatsAppConnectButton.tsx
import React, { useEffect, useRef } from 'react';
import { Facebook } from 'lucide-react';
import { loadFacebookSdk } from '../lib/facebookSdk';

const API_URL = import.meta.env.VITE_BACKEND_API_URL;
const APP_ID = import.meta.env.VITE_META_APP_ID;
const CONFIG_ID = import.meta.env.VITE_META_CONFIG_ID;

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
  
  // Guardamos a URI usada no login para enviar idêntica ao backend depois
  const usedRedirectUri = useRef<string>(''); 

  // Função para pegar a URL limpa (sem hash ou query params)
  const getCleanUri = () => {
    // Remove a barra final se houver, para padronizar
    const uri = window.location.origin + window.location.pathname;
    return uri.endsWith('/') ? uri.slice(0, -1) : uri;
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
        // Passamos a mesma URI que foi usada no FB.login
        sendToBackend(oauthCode.current, signupData.current.wabaId, signupData.current.phoneId, usedRedirectUri.current);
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

      // 1. Definimos a URL exata AGORA
      const currentUri = getCleanUri();
      usedRedirectUri.current = currentUri; // Salva para usar no backend

      console.log(`👉 Iniciando login. Forçando redirect_uri: ${currentUri}`);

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
          // 2. FORÇAMOS O SDK A USAR ESSA URL EXATA
          redirect_uri: currentUri, 
          scope: 'business_management,whatsapp_business_management,whatsapp_business_messaging,whatsapp_business_manage_events'
        }
      );
    } catch (e) {
      console.error(e);
      alert('Erro ao iniciar');
    }
  };

  const sendToBackend = async (code: string, wabaId: string, phoneId: string, uriUsed: string) => {
    try {
      const token = localStorage.getItem('crm_token');

      console.log('📤 Enviando para backend:', { code, redirect_uri: uriUsed });

      const res = await fetch(`${API_URL}/auth/whatsapp/callback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify({
          code,
          redirect_uri: uriUsed, // 3. Backend recebe EXATAMENTE a mesma string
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