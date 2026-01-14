// src/components/WhatsAppConnectButton.tsx
import React from 'react';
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

  const launchWhatsAppSignup = async () => {
    try {
      // 🔐 GARANTE SDK + FB.init()
      await loadFacebookSdk(APP_ID);

      window.FB.login(
        (response: any) => {
          if (response?.authResponse?.code) {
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
