// frontend/src/lib/facebookSdk.ts

declare global {
  interface Window {
    FB: any;
    fbAsyncInit?: () => void;
  }
}

let sdkPromise: Promise<void> | null = null;
let isInitialized = false;

export function loadFacebookSdk(appId: string): Promise<void> {
  // 1. Se já está inicializado e pronto, resolve imediatamente
  if (isInitialized && window.FB) {
    return Promise.resolve();
  }

  // 2. Se a promise já existe (script está a carregar), retorna-a
  if (sdkPromise) return sdkPromise;

  sdkPromise = new Promise((resolve, reject) => {
    if (!appId) {
      reject(new Error("App ID está vazio."));
      return;
    }

    // 3. Função segura para inicializar
    const doInit = () => {
      try {
        window.FB.init({
          appId,
          cookie: true,
          xfbml: false,
          version: 'v24.0', // Mantemos a versão mais recente
        });
        isInitialized = true;
        //console.log("✅ SDK da Meta inicializado com sucesso.");
        resolve();
      } catch (err) {
        console.error("❌ Falha no FB.init():", err);
        reject(err);
      }
    };

    // 4. Se o script base já existe na janela E já tem a função init
    if (window.FB && typeof window.FB.init === 'function') {
      doInit();
      return;
    }

    // 5. Prepara o callback global (o Facebook chama isto quando terminar de carregar)
    window.fbAsyncInit = () => {
      doInit();
    };

    // 6. Injeta o script apenas se não existir no DOM
    const scriptId = 'facebook-jssdk';
    if (!document.getElementById(scriptId)) {
      //console.log("⬇️ Injetando script do Facebook...");
      const script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://connect.facebook.net/pt_BR/sdk.js';
      script.async = true;
      script.defer = true;
      script.onerror = () => reject(new Error('Erro de rede ao carregar o script da Meta'));

      // Inserir antes da primeira tag script para prioridade
      const fjs = document.getElementsByTagName('script')[0];
      if (fjs && fjs.parentNode) {
        fjs.parentNode.insertBefore(script, fjs);
      } else {
        document.body.appendChild(script);
      }
    }
  });

  return sdkPromise;
}