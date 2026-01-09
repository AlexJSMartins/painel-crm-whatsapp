// src/components/WhatsAppConnectButton.tsx
import React, { useEffect } from 'react';
import { Facebook } from 'lucide-react';

const API_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3000';
const CONFIG_ID = import.meta.env.VITE_META_CONFIG_ID;
const APP_ID = import.meta.env.VITE_META_APP_ID;

declare global {
  interface Window {
    FB: any;
    fbAsyncInit: () => void;
  }
}

interface WhatsAppConnectButtonProps {
  onSuccess: () => void;
}

export const WhatsAppConnectButton: React.FC<WhatsAppConnectButtonProps> = ({ onSuccess }) => {

  useEffect(() => {
    // 1. Setup do Callback de Inicialização
    // @ts-ignore
    if (!window.fbAsyncInit) {
        window.fbAsyncInit = function() {
            window.FB.init({
                appId      : APP_ID, // <--- IMPORTANTE: PREENCHA SEU APP ID
                cookie     : true,
                xfbml      : true,
                version    : 'v21.0'
            });
        };
    }

    // 2. Carregamento do Script (se ainda não existir)
    (function(d, s, id){
       var js, fjs = d.getElementsByTagName(s)[0];
       if (d.getElementById(id)) {return;}
       js = d.createElement(s) as HTMLScriptElement; 
       js.id = id;
       // @ts-ignore
       js.src = "https://connect.facebook.net/en_US/sdk.js";
       // @ts-ignore
       fjs.parentNode.insertBefore(js, fjs);
    }(document, 'script', 'facebook-jssdk'));
  }, []);

  const launchWhatsAppSignup = () => {
    if (!window.FB) {
      alert("SDK do Facebook ainda carregando ou bloqueado. Tente recarregar a página.");
      return;
    }

    // Abre o Popup Mágico
    window.FB.login(function (response: any) {
      if (response.authResponse) {
        const code = response.authResponse.code;
        sendCodeToBackend(code);
      } else {
        console.log('Usuário cancelou o login ou erro ocorreu.');
      }
    }, {
      config_id: CONFIG_ID, // <--- IMPORTANTE: PREENCHA SEU CONFIG ID
      response_type: 'code',
      override_default_response_type: true,
      scope: 'whatsapp_business_management, whatsapp_business_messaging'
    });
  };

  const sendCodeToBackend = async (code: string) => {
    try {
      const token = localStorage.getItem('crm_token');
      
      const res = await fetch(`${API_URL}/auth/whatsapp/callback`, {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
            'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify({ code: code })
      });
      
      const data = await res.json();
      
      if(data.success) {
          alert('WhatsApp Conectado com Sucesso!');
          onSuccess(); // Avisa o pai para atualizar
      } else {
          alert('Erro ao conectar: ' + (data.message || 'Desconhecido'));
      }
    } catch (error) {
      console.error('Erro ao conectar', error);
      alert('Erro de conexão com o servidor.');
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