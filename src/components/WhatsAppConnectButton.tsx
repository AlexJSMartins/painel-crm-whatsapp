// src/components/WhatsAppConnectButton.tsx
import React, { useEffect, useRef } from 'react'; // 👈 Importe useEffect e useRef
import { Facebook } from 'lucide-react';
import { loadFacebookSdk } from '../lib/facebookSdk';

const API_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3000';
const CONFIG_ID = import.meta.env.VITE_META_CONFIG_ID as string;
const APP_ID = import.meta.env.VITE_META_APP_ID as string;

declare global {
  interface Window {
    FB: any;
  }
}

interface WhatsAppConnectButtonProps {
  onSuccess: () => void;
}

export const WhatsAppConnectButton: React.FC<WhatsAppConnectButtonProps> = ({ onSuccess }) => {
  
  // 1️⃣ useRef para guardar os IDs temporariamente sem renderizar de novo
  const facebookData = useRef({ wabaId: '', phoneId: '' });

  // 2️⃣ useEffect para ouvir o evento "FINISH" do popup do Facebook
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      // Por segurança, você pode verificar event.origin, mas no dev mode local as vezes varia.
      try {
        // O Facebook manda os dados como string JSON
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        
        if (data.type === 'WA_EMBEDDED_SIGNUP') {
          if (data.event === 'FINISH') {
            console.log("✅ Dados recebidos do Facebook:", data.data);
            const { waba_id, phone_number_id } = data.data;
            // Salva na memória para usar quando o FB.login terminar
            facebookData.current = { wabaId: waba_id, phoneId: phone_number_id };
          } else if (data.event === 'CANCEL') {
            console.log("Usuário cancelou o fluxo.");
          }
        }
      } catch (e) {
        // Ignora mensagens que não são JSON (outras extensões, etc)
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const launchWhatsAppSignup = async () => {
    try {
      await loadFacebookSdk(APP_ID);

      window.FB.login(
        (response: any) => {
          if (response?.authResponse?.code) {
            // Agora enviamos o Code + os IDs que capturamos
            sendCodeToBackend(response.authResponse.code);
          } else {
            console.log('Login cancelado ou sem autorização.');
          }
        },
        {
          config_id: CONFIG_ID,
          response_type: 'code',
          override_default_response_type: true,
          scope: 'business_management,whatsapp_business_management,whatsapp_business_messaging,whatsapp_business_manage_events'
        }
      );

    } catch (error) {
      console.error('Erro ao iniciar Embedded Signup', error);
      alert('Erro ao iniciar conexão com o Facebook.');
    }
  };

  const sendCodeToBackend = async (code: string) => {
    try {
      const token = localStorage.getItem('crm_token');
      const currentUrl = window.location.href; 
      
      // Pega os dados capturados pelo Listener
      const { wabaId, phoneId } = facebookData.current;

      console.log("📤 Enviando para o backend:", { code, wabaId, phoneId });

      const res = await fetch(`${API_URL}/auth/whatsapp/callback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify({ 
          code, 
          redirect_uri: currentUrl,
          waba_id: wabaId,   // 👈 Envia ID da WABA
          phone_id: phoneId  // 👈 Envia ID do Telefone
        }),
      });

      const data = await res.json();

      if (data.success) {
        alert('WhatsApp conectado com sucesso!');
        onSuccess();
      } else {
        alert('Erro ao conectar: ' + (data.message || 'Erro desconhecido'));
      }
    } catch (error) {
      console.error('Erro ao enviar code', error);
      alert('Erro de comunicação com o servidor.');
    }
  };

  return (
    <button
      onClick={launchWhatsAppSignup}
      className="flex items-center gap-2 bg-[#1877F2] hover:bg-[#166fe5] text-white px-4 py-2 rounded-lg font-bold shadow-sm transition-all text-sm"
    >
      <Facebook size={18} fill="white" />
      Conectar WhatsApp
    </button>
  );
};