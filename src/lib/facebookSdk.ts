// frontend/src/lib/facebookSdk.ts

declare global {
  interface Window {
    FB: any;
    fbAsyncInit?: () => void;
  }
}

let sdkPromise: Promise<void> | null = null;

export function loadFacebookSdk(appId: string): Promise<void> {
  if (sdkPromise) return sdkPromise;

  sdkPromise = new Promise((resolve, reject) => {

    // Se já existe FB e já foi inicializado
    if (window.FB && window.FB.getLoginStatus) {
      resolve();
      return;
    }

    window.fbAsyncInit = function () {
      if (!window.FB) {
        reject(new Error("FB não disponível"));
        return;
      }

      window.FB.init({
        appId,
        cookie: true,
        xfbml: false,
        version: 'v24.0', // já atualiza aqui
      });

      resolve();
    };

    const existingScript = document.getElementById('facebook-jssdk');

    if (!existingScript) {
      const script = document.createElement('script');
      script.id = 'facebook-jssdk';
      script.src = 'https://connect.facebook.net/pt_BR/sdk.js';
      script.async = true;
      script.defer = true;
      script.onerror = () => reject(new Error('Erro ao carregar SDK'));
      document.body.appendChild(script);
    }
  });

  return sdkPromise;
}