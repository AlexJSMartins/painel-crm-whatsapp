// frontend/src/components/WhatsAppConnectButton.tsx
import React, { useEffect, useRef } from 'react';
import { Facebook } from 'lucide-react';
import { loadFacebookSdk } from '../lib/facebookSdk';

const API_URL = import.meta.env.VITE_BACKEND_API_URL;

// 🛡️ BLINDAGEM: Remove aspas, espaços e sinais de igual que o Vite possa ter injetado
const rawAppId = import.meta.env.VITE_META_APP_ID || '';
const rawConfigId = import.meta.env.VITE_META_CONFIG_ID || '';

const APP_ID = String(rawAppId).replace(/[^0-9]/g, '');
const CONFIG_ID = String(rawConfigId).replace(/[^0-9]/g, '');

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

  // Guardamos a URI exata usada no momento do clique
  const usedRedirectUri = useRef<string>('');

  // --- 1. NORMALIZAÇÃO DE URL ---
  // Garante que a URL termine com barra '/' antes de chamar o Facebook.
  // Isso evita que 'settings' e 'settings/' sejam tratados como diferentes.
  const ensureTrailingSlash = () => {
    const { pathname, search, hash, origin } = window.location;

    if (!pathname.endsWith('/')) {
      const newPath = pathname + '/';
      const newUrl = `${origin}${newPath}${search}${hash}`;

      // Atualiza a URL do navegador sem recarregar a página
      window.history.replaceState(null, '', newUrl);
      // console.log(`Correction URL: Adicionada barra final -> ${newUrl}`);

      return `${origin}${newPath}`; // Retorna a base com barra
    }

    return `${origin}${pathname}`;
  };

  useEffect(() => {
    const handler = (event: MessageEvent) => {
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        if (data?.type === 'WA_EMBEDDED_SIGNUP') {
          if (data.event === 'FINISH') {
            //console.log('✅ IDs capturados:', data.data);
            const { waba_id, phone_number_id } = data.data;
            signupData.current = { wabaId: waba_id, phoneId: phone_number_id };
          } else if (data.event === 'CANCEL') {
            if (checkInterval.current) clearInterval(checkInterval.current);
          }
        }
      } catch (e) { }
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
        // Envia para o backend a URL EXATA que normalizamos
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
    // console.log("🛠️ TESTE DE BUILD - APP_ID:", APP_ID, "CONFIG_ID:", CONFIG_ID);
    try {
      oauthCode.current = null;
      signupData.current = null;
      await loadFacebookSdk(APP_ID);

      // Normaliza a URL e salva na REF
      const normalizedUri = ensureTrailingSlash();
      usedRedirectUri.current = normalizedUri;

      //console.log(`👉 Iniciando login. URI Normalizada: ${normalizedUri}`);

      window.FB.login(
        (response: any) => {
          if (response?.authResponse?.code) {
            oauthCode.current = response.authResponse.code;
            waitForDataAndSend();
          } else {
            //console.log('🚫 Login cancelado.');
          }
        },
        {
          config_id: CONFIG_ID,
          response_type: 'code',
          override_default_response_type: true,
          // Forçamos o SDK a usar a nossa URL normalizada
          redirect_uri: normalizedUri,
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

      const res = await fetch(`${API_URL}/auth/whatsapp/callback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify({
          code,
          redirect_uri: uriUsed, // Envia a URI normalizada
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