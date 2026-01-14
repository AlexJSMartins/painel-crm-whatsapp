// frontend/src/lib/facebookSdk.ts

/* 1️⃣ Declaração global para o TypeScript */
declare global {
  interface Window {
    FB: any;
    fbAsyncInit?: () => void;
  }
}

/* 2️⃣ Controle de carregamento */
let sdkLoaded = false;
let sdkPromise: Promise<void> | null = null;

/* 3️⃣ Função reutilizável */
export function loadFacebookSdk(appId: string): Promise<void> {
  if (sdkLoaded) return Promise.resolve();
  if (sdkPromise) return sdkPromise;

  sdkPromise = new Promise((resolve, reject) => {
    window.fbAsyncInit = () => {
      if (!window.FB) {
        reject(new Error('Facebook SDK não carregou corretamente'));
        return;
      }

      window.FB.init({
        appId,
        cookie: true,
        xfbml: false,
        version: 'v21.0',
      });

      sdkLoaded = true;
      resolve();
    };

    // Evita carregar duas vezes
    if (!document.getElementById('facebook-jssdk')) {
      const script = document.createElement('script');
      script.id = 'facebook-jssdk';
      script.src = 'https://connect.facebook.net/en_US/sdk.js';
      script.async = true;
      script.defer = true;

      script.onerror = () =>
        reject(new Error('Falha ao carregar o SDK do Facebook'));

      document.body.appendChild(script);
    }
  });

  return sdkPromise;
}
