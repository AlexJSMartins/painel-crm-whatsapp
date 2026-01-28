// src/ui/toaster.tsx
import { useEffect, useState } from "react";
import { useToast } from "./use-toast";

// Atualize a interface aqui também para refletir o use-toast
interface ToastData {
  title: string;
  description?: string;
  variant?: "default" | "destructive";
  className?: string; // <--- NOVO
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function Toast() {
  const { subscribe } = useToast();
  const [toast, setToast] = useState<ToastData | null>(null);

  useEffect(() => {
    return subscribe((data) => {
      setToast(data);
      setTimeout(() => setToast(null), 4000);
    });
  }, [subscribe]);

  if (!toast) return null;

  const isError = toast.variant === "destructive";

  return (
    <div className="fixed bottom-5 right-5 z-50">
      <div
        // AQUI ESTÁ A MÁGICA: Adicionamos ${toast.className} no final da string
        // Isso permite que o 'bg-green-600' que enviamos sobrescreva o padrão
        className={`rounded-lg shadow-lg p-4 min-w-[280px] transition-all duration-300 animate-in slide-in-from-right-full
        ${isError ? "bg-red-600 text-white" : "bg-surface text-text-primary"}
        ${toast.className || ""} 
        `}
      >
        <p className="font-semibold">{toast.title}</p>

        {toast.description && (
          <p className={`text-sm mt-1 ${isError || toast.className?.includes('text-white') ? 'opacity-90' : 'text-text-secondary'}`}>
            {toast.description}
          </p>
        )}

        {toast.action && (
          <button
            onClick={toast.action.onClick}
            className="mt-3 text-sm underline"
          >
            {toast.action.label}
          </button>
        )}
      </div>
    </div>
  );
}