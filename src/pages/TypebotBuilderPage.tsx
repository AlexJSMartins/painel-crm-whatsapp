/* // frontend/src/pages/TypebotBuilderPage.tsx

import { Helmet } from 'react-helmet-async';

export default function TypebotBuilderPage() {
  return (
    <>
      <Helmet title="Construtor Visual" />
      <div className="flex h-full w-full flex-col bg-page">
        <div className="mb-4">
          <h1 className="text-2xl font-bold">Construtor Visual</h1>
          <p className="text-sm text-muted-foreground">Arraste e solte para criar fluxos.</p>
        </div>
        <iframe
          src={import.meta.env.VITE_TYPEBOT_BUILDER_URL}
          className="flex-1 w-full h-full border-none"
          title="Typebot Builder"
          allow="clipboard-read; clipboard-write"
        ></iframe>
      </div>
    </>
  );
}
 */