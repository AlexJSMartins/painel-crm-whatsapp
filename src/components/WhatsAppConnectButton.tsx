import React, { useEffect, useRef } from 'react';
import { Facebook } from 'lucide-react';
import { loadFacebookSdk } from '../lib/facebookSdk';

const API_URL = import.meta.env.VITE_BACKEND_API_URL;
const APP_ID = import.meta.env.VITE_META_APP_ID;
const CONFIG_ID = import.meta.env.VITE_META_CONFIG_ID;
const REDIRECT_URI = import.meta.env.VITE_META_REDIRECT_URI;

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

  const trySend = () => {
    if (oauthCode.current && signupData.current) {
      sendToBackend(
        oauthCode.current,
        signupData.current.wabaId,
        signupData.current.phoneId,
      );
    }
  };

  // 🔔 Listener do Embedded Signup
  useEffect(() => {
    const handler = (event: MessageEvent) => {
      try {
        const data =
          typeof event.data === 'string'
            ? JSON.parse(event.data)
            : event.data;

        if (data?.type === 'WA_EMBEDDED_SIGNUP') {
          if (data.event === 'FINISH') {
            console.log('✅ Embedded Signup FINISH', data.data);

            signupData.current = {
              wabaId: data.data.waba_id,
              phoneId: data.data.phone_number_id,
            };

            trySend();
          }

          if (data.event === 'CANCEL') {
            console.warn('❌ Usuário cancelou o Embedded Signup');
          }
        }
      } catch {
        // ignora ruído
      }
    };

    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, []);

  const launchSignup = async () => {
    try {
      await loadFacebookSdk(APP_ID);

      window.FB.login(
        (response: any) => {
          if (response?.authResponse?.code) {
            oauthCode.current = response.authResponse.code;
            trySend();
          } else {
            alert('Login não autorizado');
          }
        },
        {
          config_id: CONFIG_ID,
          response_type: 'code',
          override_default_response_type: true,
          redirect_uri: REDIRECT_URI,
          scope:
            'business_management,whatsapp_business_management,whatsapp_business_messaging,whatsapp_business_manage_events',
        },
      );
    } catch (e) {
      console.error(e);
      alert('Erro ao iniciar Embedded Signup');
    }
  };

  const sendToBackend = async (
    code: string,
    wabaId: string,
    phoneId: string,
  ) => {
    try {
      const token = localStorage.getItem('crm_token');

      const res = await fetch(`${API_URL}/auth/whatsapp/callback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          code,
          redirect_uri: REDIRECT_URI,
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
