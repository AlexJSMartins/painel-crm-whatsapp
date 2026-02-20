// frontend/src/lib/facebookSdk.ts

declare global {
  interface Window {
    FB: any;
    fbAsyncInit?: () => void;
  }
}

let sdkPromise: Promise<void> | null = null;

export function loadFacebookSdk(appId: string): Promise<void> {
  // Retorna a promise existente se já estiver em andamento/resolvida
  if (sdkPromise) return sdkPromise;

  sdkPromise = new Promise((resolve, reject) => {
    // 1. Validação de segurança para o .env
    if (!appId) {
      console.error("❌ Meta APP_ID não encontrado! Verifique o arquivo .env.");
      reject(new Error("App ID está vazio."));
      return;
    }

    // Função centralizada para inicializar o SDK
    const initFB = () => {
      window.FB.init({
        appId,
        cookie: true,
        xfbml: false,
        version: 'v24.0', // Versão atualizada
      });
      resolve();
    };

    // 2. Se o objeto FB já existe no navegador (ex: HMR do Vite ou remount)
    // Inicializamos imediatamente e ignoramos a injeção do script
    if (window.FB) {
      initFB();
      return;
    }

    // 3. Se não existe, preparamos o callback para quando o script baixar
    window.fbAsyncInit = initFB;

    // 4. Injetamos o script da Meta
    const existingScript = document.getElementById('facebook-jssdk');

    if (!existingScript) {
      const script = document.createElement('script');
      script.id = 'facebook-jssdk';
      script.src = 'https://connect.facebook.net/pt_BR/sdk.js';
      script.async = true;
      script.defer = true;
      script.onerror = () => reject(new Error('Erro ao carregar o SDK do Facebook'));
      document.body.appendChild(script);
    }
  });

  return sdkPromise;
}