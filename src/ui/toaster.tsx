import { useEffect, useState } from "react";
import { useToast } from "./use-toast";

interface ToastData {
  title: string;
  description?: string;
  variant?: "default" | "destructive";
  className?: string;
}

export function Toast() {
  const { subscribe } = useToast();
  const [toastData, setToastData] = useState<ToastData | null>(null);

  useEffect(() => {
    return subscribe((data) => {
      setToastData(data);
      // Oculta o toast após 4 segundos
      const timer = setTimeout(() => setToastData(null), 4000);
      return () => clearTimeout(timer);
    });
  }, [subscribe]);

  if (!toastData) return null;

  const isError = toastData.variant === "destructive";
  // Verifica se o comando enviado pela página contém a classe de sucesso que definimos
  const isSuccess = toastData.className?.includes('bg-green-600');

  return (
    <div className="fixed bottom-5 right-5 z-[9999] animate-in slide-in-from-bottom-5 duration-300">
      <div
        className={`rounded-xl shadow-2xl p-4 min-w-[320px] border-2 flex flex-col gap-1
        ${isError 
            ? "bg-red-600 border-red-800 text-white" 
            : isSuccess 
                ? "bg-green-600 border-green-800 text-white" 
                : "bg-blue-600 border-blue-800 text-white"
        } ${toastData.className || ""}
        `}
      >
        <p className="font-bold text-sm tracking-wide uppercase">
            {toastData.title}
        </p>
        {toastData.description && (
            <p className="text-xs font-medium opacity-90 leading-relaxed">
                {toastData.description}
            </p>
        )}
      </div>
    </div>
  );
}